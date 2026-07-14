import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { CheckCircle, AlertCircle, Edit3, Save, X } from 'lucide-react';
import { ExtractedTaxData } from '@/lib/documentProcessor';

interface ExtractedDataReviewProps {
  extractedData: ExtractedTaxData;
  onConfirm: (data: ExtractedTaxData) => void;
  onCancel: () => void;
}

export const ExtractedDataReview: React.FC<ExtractedDataReviewProps> = ({
  extractedData,
  onConfirm,
  onCancel
}) => {
  const [editingData, setEditingData] = useState<ExtractedTaxData>(extractedData);
  const [isEditing, setIsEditing] = useState(false);

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-green-500';
    if (confidence >= 0.6) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getConfidenceText = (confidence: number) => {
    if (confidence >= 0.8) return 'Élevée';
    if (confidence >= 0.6) return 'Moyenne';
    return 'Faible';
  };

  const handleSave = () => {
    setIsEditing(false);
    onConfirm(editingData);
  };

  const handleCancel = () => {
    setEditingData(extractedData);
    setIsEditing(false);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Données extraites du document
            </span>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="flex items-center gap-1">
                <div className={`w-2 h-2 rounded-full ${getConfidenceColor(extractedData.confidence)}`} />
                Confiance: {getConfidenceText(extractedData.confidence)}
              </Badge>
              {!isEditing && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsEditing(true)}
                >
                  <Edit3 className="h-4 w-4 mr-1" />
                  Modifier
                </Button>
              )}
            </div>
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Vérifiez et corrigez les données extraites si nécessaire
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          {extractedData.confidence < 0.6 && (
            <div className="flex items-center gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <AlertCircle className="h-4 w-4 text-yellow-600" />
              <p className="text-sm text-yellow-800">
                La confiance d'extraction est faible. Veuillez vérifier attentivement les données.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cadastralReference">Référence cadastrale</Label>
              <Input
                id="cadastralReference"
                value={editingData.cadastralReference}
                onChange={(e) => setEditingData({
                  ...editingData,
                  cadastralReference: e.target.value
                })}
                disabled={!isEditing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ownerName">Propriétaire</Label>
              <Input
                id="ownerName"
                value={editingData.ownerName}
                onChange={(e) => setEditingData({
                  ...editingData,
                  ownerName: e.target.value
                })}
                disabled={!isEditing}
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="propertyAddress">Adresse du bien</Label>
              <Input
                id="propertyAddress"
                value={editingData.propertyAddress}
                onChange={(e) => setEditingData({
                  ...editingData,
                  propertyAddress: e.target.value
                })}
                disabled={!isEditing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="propertyType">Type de bien</Label>
              <Select
                value={editingData.propertyType}
                onValueChange={(value) => setEditingData({
                  ...editingData,
                  propertyType: value
                })}
                disabled={!isEditing}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MAISON">Maison</SelectItem>
                  <SelectItem value="APPARTEMENT">Appartement</SelectItem>
                  <SelectItem value="COMMERCIAL">Commercial</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="livingArea">Surface habitable (m²)</Label>
              <Input
                id="livingArea"
                type="number"
                value={editingData.livingArea}
                onChange={(e) => setEditingData({
                  ...editingData,
                  livingArea: parseFloat(e.target.value) || 0
                })}
                disabled={!isEditing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="numberOfRooms">Nombre de pièces</Label>
              <Input
                id="numberOfRooms"
                type="number"
                value={editingData.numberOfRooms}
                onChange={(e) => setEditingData({
                  ...editingData,
                  numberOfRooms: parseInt(e.target.value) || 0
                })}
                disabled={!isEditing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="taxAmount">Montant de la taxe (€)</Label>
              <Input
                id="taxAmount"
                type="number"
                step="0.01"
                value={editingData.taxAmount}
                onChange={(e) => setEditingData({
                  ...editingData,
                  taxAmount: parseFloat(e.target.value) || 0
                })}
                disabled={!isEditing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cadastralValue">Valeur locative cadastrale (€)</Label>
              <Input
                id="cadastralValue"
                type="number"
                step="0.01"
                value={editingData.cadastralValue}
                onChange={(e) => setEditingData({
                  ...editingData,
                  cadastralValue: parseFloat(e.target.value) || 0
                })}
                disabled={!isEditing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="taxYear">Année de taxation</Label>
              <Input
                id="taxYear"
                type="number"
                value={editingData.taxYear}
                onChange={(e) => setEditingData({
                  ...editingData,
                  taxYear: parseInt(e.target.value) || new Date().getFullYear()
                })}
                disabled={!isEditing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bathrooms">Salles de bain</Label>
              <Input
                id="bathrooms"
                type="number"
                value={editingData.comfortElements.bathrooms}
                onChange={(e) => setEditingData({
                  ...editingData,
                  comfortElements: {
                    ...editingData.comfortElements,
                    bathrooms: parseInt(e.target.value) || 1
                  }
                })}
                disabled={!isEditing}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="toilets">WC</Label>
              <Input
                id="toilets"
                type="number"
                value={editingData.comfortElements.toilets}
                onChange={(e) => setEditingData({
                  ...editingData,
                  comfortElements: {
                    ...editingData.comfortElements,
                    toilets: parseInt(e.target.value) || 1
                  }
                })}
                disabled={!isEditing}
              />
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            {isEditing ? (
              <>
                <Button onClick={handleSave} className="flex-1">
                  <Save className="h-4 w-4 mr-2" />
                  Enregistrer les modifications
                </Button>
                <Button variant="outline" onClick={handleCancel}>
                  <X className="h-4 w-4 mr-2" />
                  Annuler
                </Button>
              </>
            ) : (
              <>
                <Button onClick={() => onConfirm(editingData)} className="flex-1">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Confirmer et continuer
                </Button>
                <Button variant="outline" onClick={onCancel}>
                  Recommencer
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};