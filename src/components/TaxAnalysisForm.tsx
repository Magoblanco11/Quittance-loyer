import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Upload, FileText, MapPin, Home, Euro, Mail, Zap, CheckCircle2, AlertCircle, Calculator, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { OCRProcessor } from "./OCRProcessor";
import { AddressValidationWorkflow } from "./AddressValidationWorkflow";
import { ExtractedTaxData } from "@/lib/documentProcessor";
import { INSEEAddressData } from "@/lib/inseeService";
import { GeorenowDPEData } from "@/lib/georenovService";
import { AuditService } from "@/lib/auditService";
import { emailSchema } from "@/lib/emailValidationSchema";

// Schéma de validation du formulaire avec Zod
const formSchema = z.object({
  email: emailSchema,
  propertyType: z.string().min(1, "Le type de bien est obligatoire"),
  livingArea: z.number().min(1, "La surface habitable doit être supérieure à 0"),
  annexesArea: z.number().optional(),
  bathrooms: z.number().min(0),
  toilets: z.number().min(0),
  currentTaxAmount: z.number().min(1, "Le montant de la taxe est obligatoire"),
  taxYear: z.number(),
  autoRetrieveDocuments: z.boolean(),
  hasDPE: z.boolean(),
});

type PropertyTaxFormData = z.infer<typeof formSchema>;

// Remove ValidatedAddress interface as we now use INSEEAddressData

interface TaxAnalysisFormProps {
  onAuthRequired: () => void;
}

export function TaxAnalysisForm({ onAuthRequired }: TaxAnalysisFormProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [dpeFiles, setDpeFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [extractedData, setExtractedData] = useState<ExtractedTaxData[]>([]);
  const [showOCR, setShowOCR] = useState(false);
  const [dpeProcessing, setDpeProcessing] = useState(false);
  const [dpeResults, setDpeResults] = useState<any>(null);
  const [dpeConfirmed, setDpeConfirmed] = useState(false);
  const [validatedAddress, setValidatedAddress] = useState<INSEEAddressData | null>(null);
  const [foundDPE, setFoundDPE] = useState<GeorenowDPEData | null>(null);
  const [showManualDPEUpload, setShowManualDPEUpload] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset
  } = useForm<PropertyTaxFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: '',
      propertyType: '',
      livingArea: 0,
      annexesArea: 0,
      taxYear: new Date().getFullYear(),
      autoRetrieveDocuments: false,
      bathrooms: 1,
      toilets: 1,
      hasDPE: false,
      currentTaxAmount: 0,
    }
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const fileArray = Array.from(files);
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
      
      const validFiles = fileArray.filter(file => {
        if (!allowedTypes.includes(file.type)) {
          toast.error(`Le fichier ${file.name} n'est pas au bon format. Seuls les PDF et images sont acceptés.`);
          return false;
        }
        if (file.size > 10 * 1024 * 1024) { // 10MB
          toast.error(`Le fichier ${file.name} est trop volumineux (max 10MB).`);
          return false;
        }
        return true;
      });

      setUploadedFiles(prev => [...prev, ...validFiles]);
      toast.success(`${validFiles.length} fichier(s) ajouté(s)`);
      
      if (validFiles.length > 0) {
        setShowOCR(true);
      }
    }
  };

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index));
    if (uploadedFiles.length === 1) {
      setShowOCR(false);
      setExtractedData([]);
    }
  };

  const handleDpeFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const fileArray = Array.from(files);
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
      
      const validFiles = fileArray.filter(file => {
        if (!allowedTypes.includes(file.type)) {
          toast.error(`Le fichier DPE ${file.name} n'est pas au bon format. Seuls les PDF et images sont acceptés.`);
          return false;
        }
        if (file.size > 10 * 1024 * 1024) { // 10MB
          toast.error(`Le fichier DPE ${file.name} est trop volumineux (max 10MB).`);
          return false;
        }
        return true;
      });

      if (validFiles.length > 0) {
        setDpeFiles(prev => [...prev, ...validFiles]);
        toast.success(`${validFiles.length} fichier(s) DPE ajouté(s) avec succès`);
        
        // Process immediately
        await processDpeFile(validFiles[0]);
      }
    }
  };

  const processDpeFile = async (file: File) => {
    setDpeProcessing(true);
    setDpeResults(null);
    
    try {
      // Get current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Vous devez être connecté pour traiter le DPE");
        return;
      }

      // Upload file to storage
      const fileExt = file.name.split('.').pop();
      const fileName = `dpe_temp_${Date.now()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('dpe-documents')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Process DPE
      const { data, error } = await supabase.functions.invoke('process-dpe', {
        body: {
          dossier_id: 'temp', // Temporary processing
          file_path: filePath
        }
      });

      if (error) throw error;

      if (data?.success && data?.extracted_data) {
        setDpeResults(data.extracted_data);
        toast.success("DPE analysé avec succès !");
      }

    } catch (error: any) {
      console.error('DPE processing error:', error);
      toast.error("Erreur lors de l'analyse du DPE: " + error.message);
    } finally {
      setDpeProcessing(false);
    }
  };

  const confirmDpeData = () => {
    setDpeConfirmed(true);
    
    // Auto-fill form with DPE data if available
    if (dpeResults) {
      if (dpeResults.surface_habitable_totale) {
        setValue("livingArea", dpeResults.surface_habitable_totale);
      }
      toast.success("Données DPE confirmées et intégrées au formulaire");
    }
  };

  const removeDpeFile = (index: number) => {
    setDpeFiles(files => files.filter((_, i) => i !== index));
  };

  const handleDataExtracted = async (data: ExtractedTaxData[]) => {
    setExtractedData(data);
    
    // Auto-fill form with extracted data if available
    if (data.length > 0) {
      const firstDoc = data[0];
      
      // Préremplir la surface si disponible
      if (firstDoc.livingArea && firstDoc.livingArea > 0) {
        setValue("livingArea", firstDoc.livingArea);
      }
      
      if (firstDoc.taxAmount && firstDoc.taxAmount > 0) {
        setValue("currentTaxAmount", firstDoc.taxAmount);
      }
      
      if (firstDoc.taxYear && firstDoc.taxYear > 2000) {
        setValue("taxYear", firstDoc.taxYear);
      }
      
      if (firstDoc.comfortElements.bathrooms) {
        setValue("bathrooms", firstDoc.comfortElements.bathrooms);
      }
      
      if (firstDoc.comfortElements.toilets) {
        setValue("toilets", firstDoc.comfortElements.toilets);
      }
      
      // Mapper le type de propriété
      if (firstDoc.propertyType) {
        const propertyTypeMapping = {
          'MAISON': 'house',
          'APPARTEMENT': 'apartment',
          'COMMERCIAL': 'commercial'
        };
        const mappedType = propertyTypeMapping[firstDoc.propertyType as keyof typeof propertyTypeMapping];
        if (mappedType) {
          setValue("propertyType", mappedType);
        }
      }
      
            // Note: L'adresse sera maintenant validée via le nouveau workflow
      
      toast.success("Formulaire pré-rempli avec les données extraites du document");
    }
  };

  // Handle address validation from new workflow
  const handleAddressValidated = async (address: INSEEAddressData) => {
    setValidatedAddress(address);
    
    // Log address validation
    await AuditService.logAction('address_validated', {
      address: `${address.adresse}, ${address.codePostal} ${address.ville}`,
      source: address.source,
      code_insee: address.codeInsee,
      score: address.score
    });
  };

  // Handle DPE confirmation from workflow
  const handleDPEConfirmed = async (dpe: GeorenowDPEData) => {
    setFoundDPE(dpe);
    setValue("hasDPE", true);
    
    // Auto-fill form with DPE data
    if (dpe.surface && dpe.surface > 0) {
      setValue("livingArea", dpe.surface);
    }
    
    toast.success("DPE confirmé et intégré au formulaire !");
  };

  // Handle manual DPE upload request
  const handleManualUploadRequested = () => {
    setShowManualDPEUpload(true);
  };

  const uploadFileToStorage = async (file: File, propertyId: string) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = `${propertyId}/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('property-documents')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    return { fileName: file.name, filePath, fileSize: file.size, mimeType: file.type };
  };

  const onSubmit = async (data: PropertyTaxFormData) => {
    // Check required fields
    if (!data.email || !validatedAddress || !data.currentTaxAmount) {
      toast.error("Veuillez remplir tous les champs obligatoires et valider votre adresse");
      return;
    }

    // Check if user is authenticated
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      onAuthRequired();
      return;
    }

    await processSubmission(data, user);
  };

  // Remove handleAddressChange as it's now handled by the workflow

  const processSubmission = async (data: PropertyTaxFormData, user: any) => {
    setSubmitting(true);
    setAnalysisProgress(0);
    
    try {
      if (!user) {
        toast.error("Erreur d'authentification");
        return;
      }

      if (!validatedAddress) {
        toast.error("Veuillez valider votre adresse");
        return;
      }

      // Step 1: Create dossier record (20%)
      setAnalysisProgress(20);
      const { data: dossier, error: dossierError } = await supabase
        .from('dossiers_taxe_fonciere')
        .insert({
          user_id: user.id,
          email: data.email,
          address: validatedAddress.adresse,
          postal_code: validatedAddress.codePostal,
          city: validatedAddress.ville,
          property_type: data.propertyType,
          living_area: data.livingArea,
          annexes_area: data.annexesArea || 0,
          current_tax_amount: data.currentTaxAmount,
          tax_year: data.taxYear,
          auto_retrieve_documents: data.autoRetrieveDocuments,
          bathrooms: data.bathrooms,
          toilets: data.toilets,
          has_dpe: dpeFiles.length > 0,
          status: 'analysis'
        })
        .select()
        .single();

      if (dossierError) throw dossierError;

      // Step 2: Upload documents (40%)
      setAnalysisProgress(40);
      for (const file of uploadedFiles) {
        const fileData = await uploadFileToStorage(file, dossier.id);
        
        const { error: documentError } = await supabase
          .from('property_documents')
          .insert({
            property_id: dossier.id,
            document_type: 'tax_notice',
            file_name: fileData.fileName,
            file_path: fileData.filePath,
            file_size: fileData.fileSize,
            mime_type: fileData.mimeType,
            extraction_data: extractedData.length > 0 ? extractedData[0] as any : null
          });

        if (documentError) throw documentError;
      }

      // Step 3: Create initial case status (60%)
      setAnalysisProgress(60);
      const { error: statusError } = await supabase
        .from('case_status')
        .insert({
          property_id: dossier.id,
          status: 'analysis'
        });

      if (statusError) throw statusError;

      // Step 3.5: Upload and process DPE files if provided (70%)
      if (dpeFiles.length > 0) {
        setAnalysisProgress(70);
        for (const dpeFile of dpeFiles) {
          const fileExt = dpeFile.name.split('.').pop();
          const fileName = `dpe_${Date.now()}.${fileExt}`;
          const filePath = `${user.id}/${fileName}`;

          const { error: dpeUploadError } = await supabase.storage
            .from('dpe-documents')
            .upload(filePath, dpeFile);

          if (dpeUploadError) {
            console.error('DPE upload error:', dpeUploadError);
            toast.warning("Erreur lors de l'upload du DPE, mais l'analyse continue.");
          } else {
            // Update dossier with DPE file path
            await supabase
              .from('dossiers_taxe_fonciere')
              .update({ dpe_file_path: filePath })
              .eq('id', dossier.id);

            // Launch DPE processing
            try {
              await supabase.functions.invoke('process-dpe', {
                body: {
                  dossier_id: dossier.id,
                  file_path: filePath
                }
              });
              toast.success("DPE en cours d'analyse pour enrichir votre dossier");
            } catch (dpeError) {
              console.error('DPE processing error:', dpeError);
            }
          }
        }
      }

      // Step 4: Launch analysis (80%)
      setAnalysisProgress(80);
      const { data: analysisResult, error: analysisError } = await supabase.functions.invoke('analyze-property-tax', {
        body: {
          propertyId: dossier.id,
          userId: user.id
        }
      });

      if (analysisError) {
        console.error('Analysis error:', analysisError);
        // Show manual processing message and stop here
        toast.warning("L'analyse automatique a rencontré un problème. Notre équipe va traiter votre dossier manuellement.");
        return; // Stop execution here, don't show success message
      }

      // Step 5: Complete (100%) - only if analysis succeeded
      setAnalysisProgress(100);
      toast.success("🎉 Votre analyse est terminée ! Vous allez recevoir votre rapport par email.");
      
      // Reset form
      reset();
      setUploadedFiles([]);
      setDpeFiles([]);
      setExtractedData([]);
      setShowOCR(false);
      setDpeResults(null);
      setDpeConfirmed(false);
      setValidatedAddress(null);
      
    } catch (error: any) {
      console.error('Error submitting form:', error);
      toast.error("Erreur lors de la création du dossier : " + error.message);
    } finally {
      setSubmitting(false);
      setAnalysisProgress(0);
    }
  };

  return (
    <div className="space-y-6">
      {/* Analysis Progress */}
      {submitting && (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary animate-pulse" />
              Analyse en cours...
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Progress value={analysisProgress} className="mb-2" />
            <p className="text-sm text-muted-foreground">
              {analysisProgress < 20 && "Préparation de l'analyse..."}
              {analysisProgress >= 20 && analysisProgress < 40 && "Création du dossier..."}
              {analysisProgress >= 40 && analysisProgress < 60 && "Upload des documents..."}
              {analysisProgress >= 60 && analysisProgress < 80 && "Traitement des données..."}
              {analysisProgress >= 80 && analysisProgress < 100 && "Génération du rapport..."}
              {analysisProgress === 100 && "Analyse terminée !"}
            </p>
          </CardContent>
        </Card>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Contact Information */}
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5 text-primary" />
              Contact (obligatoire)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div>
              <Label htmlFor="email" className="text-base font-medium">Email de contact *</Label>
              <Input
                id="email"
                type="email"
                placeholder="votre.email@exemple.com"
                {...register("email")}
                className="mt-2"
              />
              {errors.email && (
                <p className="text-sm text-destructive mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {errors.email.message}
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-1">
                Votre rapport d'analyse sera envoyé à cette adresse
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Property Information */}
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Home className="h-5 w-5 text-primary" />
              Informations du bien (obligatoire)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Address Validation Workflow */}
            <AddressValidationWorkflow
              onAddressValidated={handleAddressValidated}
              onDPEConfirmed={handleDPEConfirmed}
              onManualUploadRequested={handleManualUploadRequested}
            />

            <div>
              <Label htmlFor="propertyType" className="text-base font-medium">Type de bien *</Label>
              <Select 
                onValueChange={(value) => setValue("propertyType", value)} 
                {...register("propertyType", { required: "Le type de bien est obligatoire" })}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Sélectionnez le type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="house">Maison individuelle</SelectItem>
                  <SelectItem value="apartment">Appartement</SelectItem>
                  <SelectItem value="building">Immeuble en monopropriété</SelectItem>
                  <SelectItem value="commercial">Local commercial</SelectItem>
                </SelectContent>
              </Select>
              {errors.propertyType && (
                <p className="text-sm text-destructive mt-1">{errors.propertyType.message}</p>
              )}
            </div>

            {/* Property Details */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="livingArea" className="text-base font-medium">Surface habitable (m²) *</Label>
                <Input
                  id="livingArea"
                  type="number"
                  placeholder="100"
                  {...register("livingArea", { 
                    required: "La surface habitable est obligatoire",
                    valueAsNumber: true,
                    min: { value: 1, message: "La surface doit être positive" }
                  })}
                  className="mt-2"
                />
                {errors.livingArea && (
                  <p className="text-sm text-destructive mt-1">{errors.livingArea.message}</p>
                )}
              </div>

              <div>
                <Label htmlFor="annexesArea" className="text-base font-medium">Surface annexes (m²)</Label>
                <Input
                  id="annexesArea"
                  type="number"
                  placeholder="25"
                  {...register("annexesArea", { valueAsNumber: true })}
                  className="mt-2"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Garage, cave, grenier...
                </p>
              </div>

              <div>
                <Label htmlFor="bathrooms" className="text-base font-medium">Nb de salles de bain</Label>
                <Input
                  id="bathrooms"
                  type="number"
                  placeholder="1"
                  {...register("bathrooms", { 
                    valueAsNumber: true,
                    min: { value: 0, message: "Le nombre doit être positif" }
                  })}
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="toilets" className="text-base font-medium">Nb de toilettes</Label>
                <Input
                  id="toilets"
                  type="number"
                  placeholder="1"
                  {...register("toilets", { 
                    valueAsNumber: true,
                    min: { value: 0, message: "Le nombre doit être positif" }
                  })}
                  className="mt-2"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tax Information */}
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Euro className="h-5 w-5 text-primary" />
              Taxe foncière (obligatoire)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="currentTaxAmount" className="text-base font-medium">Montant de votre taxe foncière (€) *</Label>
                <Input
                  id="currentTaxAmount"
                  type="number"
                  placeholder="1500"
                  {...register("currentTaxAmount", { 
                    required: "Le montant de la taxe foncière est obligatoire",
                    valueAsNumber: true,
                    min: { value: 1, message: "Le montant doit être positif" }
                  })}
                  className="mt-2"
                />
                {errors.currentTaxAmount && (
                  <p className="text-sm text-destructive mt-1">{errors.currentTaxAmount.message}</p>
                )}
                <p className="text-xs text-muted-foreground mt-1">
                  Montant visible sur votre avis de taxe foncière
                </p>
              </div>

              <div>
                <Label htmlFor="taxYear" className="text-base font-medium">Année de la taxe *</Label>
                <Select 
                  onValueChange={(value) => setValue("taxYear", parseInt(value))} 
                  defaultValue={new Date().getFullYear().toString()}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2024">2024</SelectItem>
                    <SelectItem value="2023">2023</SelectItem>
                    <SelectItem value="2022">2022</SelectItem>
                    <SelectItem value="2021">2021</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Document Upload Section */}
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Documents obligatoires
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                multiple
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
                disabled={uploading}
              />
              <label htmlFor="file-upload" className="cursor-pointer">
                {uploading ? (
                  <>
                    <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
                    <p className="text-sm font-medium text-foreground">Upload en cours...</p>
                  </>
                ) : (
                  <>
                    <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm font-medium text-foreground">
                      Cliquez pour uploader vos documents
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      PDF, JPG, PNG (max 10MB par fichier)
                    </p>
                  </>
                )}
              </label>
            </div>

            {uploadedFiles.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-medium text-sm">Documents uploadés :</h4>
                {uploadedFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">{file.name}</span>
                      <span className="text-xs text-muted-foreground">
                        ({(file.size / 1024 / 1024).toFixed(1)} MB)
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* OCR Results */}
            {showOCR && (
              <OCRProcessor
                files={uploadedFiles}
                onDataExtracted={handleDataExtracted}
              />
            )}
          </CardContent>
        </Card>

        {/* DPE Upload Section */}
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              Diagnostic de Performance Énergétique (DPE) - optionnel
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* DPE section is now handled by AddressValidationWorkflow */}
            
            {showManualDPEUpload && (
              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm font-medium">Uploader votre DPE manuellement</p>
              </div>
            )}

            {/* Indicateur DPE trouvé */}
            {foundDPE && (
              <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-green-800">DPE confirmé et intégré !</p>
                  <p className="text-xs text-green-600">
                    Classe: {foundDPE.classeEnergetique} • Surface: {foundDPE.surface}m² • Année: {foundDPE.annee}
                  </p>
                </div>
              </div>
            )}

            {/* Manual DPE Upload Section */}
            {(showManualDPEUpload || foundDPE) && (
              <div className="space-y-4">
                <h4 className="font-medium">
                  {foundDPE ? 'Ou ajoutez votre propre DPE' : 'Uploadez votre DPE manuellement'}
                </h4>

                <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    multiple
                    onChange={handleDpeFileUpload}
                    className="hidden"
                    id="dpe-file-upload"
                    disabled={dpeProcessing}
                  />
                  <label htmlFor="dpe-file-upload" className="cursor-pointer">
                    {dpeProcessing ? (
                      <>
                        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
                        <p className="text-sm font-medium text-foreground">Analyse du DPE en cours...</p>
                      </>
                    ) : (
                      <>
                        <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm font-medium text-foreground">Uploader votre DPE</p>
                        <p className="text-xs text-muted-foreground mt-1">PDF, JPG, PNG (max 10MB)</p>
                      </>
                    )}
                  </label>
                </div>

                {dpeFiles.length > 0 && (
                  <div className="space-y-3">
                    {dpeFiles.map((file, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <Upload className="h-4 w-4 text-primary" />
                          <span className="text-sm font-medium">{file.name}</span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeDpeFile(index)}
                        >
                          Supprimer
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {/* DPE Results Display */}
                {dpeResults && !dpeConfirmed && (
                  <Card className="mt-4 border-2 border-green-200 bg-green-50/50 shadow-lg">
                    <CardHeader className="pb-3">
                      <CardTitle className="flex items-center gap-2 text-green-800">
                        <CheckCircle2 className="h-5 w-5" />
                        📄 Résultats du DPE analysé
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="font-medium">Classe énergétique :</span>
                            <span className="bg-orange-100 px-2 py-1 rounded text-orange-800 font-bold">
                              {dpeResults.classe_energie || 'N/A'}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="font-medium">Surface habitable :</span>
                            <span className="font-semibold text-blue-600">
                              {dpeResults.surface_habitable_totale || 'N/A'} m²
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 pt-3">
                        <Button 
                          onClick={confirmDpeData} 
                          className="bg-green-600 hover:bg-green-700"
                        >
                          ✅ Confirmer ces données
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {dpeConfirmed && (
                  <div className="flex items-center gap-2 p-3 bg-green-100 border border-green-300 rounded-lg">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-green-800 font-medium">
                      ✅ Données DPE confirmées et intégrées
                    </span>
                  </div>
                )}
              </div>
            )}

                <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleDpeFileUpload}
                className="hidden"
                id="dpe-file-upload"
                disabled={dpeProcessing}
              />
              <label htmlFor="dpe-file-upload" className="cursor-pointer">
                {dpeProcessing ? (
                  <>
                    <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
                    <p className="text-sm font-medium text-foreground">Analyse du DPE en cours...</p>
                  </>
                ) : (
                  <>
                    <Zap className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm font-medium text-foreground">
                      {foundDPE ? 'Ajoutez un autre DPE ou remplacez l\'actuel' : 'Ajoutez votre DPE pour enrichir l\'analyse'}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      PDF, JPG, PNG (max 10MB) • {foundDPE ? 'DPE déjà trouvé automatiquement' : 'Recherche automatique puis extraction des données énergétiques'}
                    </p>
                  </>
                )}
              </label>
            </div>

            {dpeFiles.length > 0 && (
              <div className="space-y-3">
                {dpeFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-primary" />
                      <span className="text-sm font-medium">{file.name}</span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeDpeFile(index)}
                    >
                      Supprimer
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* DPE Results Display */}
            {dpeResults && !dpeConfirmed && (
              <Card className="mt-4 border-2 border-green-200 bg-green-50/50 shadow-lg">
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2 text-green-800">
                    <CheckCircle2 className="h-5 w-5" />
                    📄 Résultats du DPE analysé
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium">Classe énergétique :</span>
                        <span className="bg-orange-100 px-2 py-1 rounded text-orange-800 font-bold">
                          {dpeResults.classe_energie || 'N/A'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Surface habitable :</span>
                        <span className="font-semibold text-blue-600">
                          {dpeResults.surface_habitable_totale || 'N/A'} m²
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Consommation énergétique :</span>
                        <span className="font-semibold text-purple-600">
                          {dpeResults.consommation_energie || 'N/A'} kWh/m²/an
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium">Émissions GES :</span>
                        <span className="font-semibold text-red-600">
                          {dpeResults.emissions_ges || 'N/A'} kg CO₂/m²/an
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-medium">Année de construction :</span>
                        <span className="font-semibold">
                          {dpeResults.annee_construction || 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="pt-3 border-t border-green-200">
                    <Button 
                      type="button"
                      onClick={confirmDpeData}
                      className="w-full"
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Confirmer et intégrer ces données DPE
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {dpeConfirmed && (
              <div className="flex items-center gap-2 p-3 bg-green-100 border border-green-300 rounded-lg">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span className="text-sm text-green-800 font-medium">
                  ✅ Données DPE confirmées et intégrées
                </span>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Options */}
        <Card className="shadow-elegant">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5 text-primary" />
              Options d'analyse
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="autoRetrieve"
                {...register("autoRetrieveDocuments")}
              />
              <Label htmlFor="autoRetrieve" className="text-sm">
                Récupération automatique des documents administratifs (si disponible)
              </Label>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Nous tenterons de récupérer automatiquement vos documents cadastraux et fiscaux pour une analyse plus précise.
            </p>
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="text-center">
          <Button 
            type="submit" 
            size="lg" 
            className="w-full md:w-auto px-8 py-3 text-base font-semibold"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <div className="animate-spin h-4 w-4 border-2 border-background border-t-transparent rounded-full mr-2"></div>
                Analyse en cours...
              </>
            ) : (
              <>
                <Calculator className="h-5 w-5 mr-2" />
                Analyser ma taxe foncière
              </>
            )}
          </Button>
          <p className="text-xs text-muted-foreground mt-2">
            Analyse gratuite • Rapport détaillé par email • Paiement uniquement en cas de récupération
          </p>
        </div>
      </form>
    </div>
  );
}