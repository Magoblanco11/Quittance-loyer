import { supabase } from "@/integrations/supabase/client";

export interface PropertyPhoto {
  id: string;
  dossierId: string;
  url: string;
  storagePath: string;
  type: 'streetview' | 'satellite' | 'personal' | 'document';
  caption?: string;
  angle?: number | null;
  pitch?: number | null;
  uploadedAt: string;
  filename?: string;
}

interface UploadPhotoOptions {
  dossierId: string;
  file: File | Blob;
  type: 'streetview' | 'satellite' | 'personal' | 'document';
  caption?: string;
  angle?: number | null;
  pitch?: number | null;
  filename?: string;
}

/**
 * Upload a photo to Supabase Storage and save metadata in property_documents
 */
export async function uploadPropertyPhoto(options: UploadPhotoOptions): Promise<PropertyPhoto | null> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.error('User not authenticated');
      return null;
    }

    const timestamp = Date.now();
    const isPdf = options.type === 'document';
    const ext = options.filename?.split('.').pop() || (isPdf ? 'pdf' : 'jpg');
    const fileName = `${options.type}_${options.angle || 'na'}_${timestamp}.${ext}`;
    const subDir = isPdf ? 'docs' : 'photos';
    const storagePath = `${user.id}/${options.dossierId}/${subDir}/${fileName}`;

    // Resolve content type — use file.type for both File and typed Blob (PDFs)
    const contentType = options.file.type || (isPdf ? 'application/pdf' : 'image/jpeg');

    // Upload to storage
    const { error: uploadError } = await supabase.storage
      .from('property-documents')
      .upload(storagePath, options.file, {
        contentType,
        upsert: false
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      return null;
    }

    // Get public URL (signed URL for private bucket)
    const { data: urlData } = await supabase.storage
      .from('property-documents')
      .createSignedUrl(storagePath, 60 * 60 * 24 * 365); // 1 year validity

    if (!urlData?.signedUrl) {
      console.error('Failed to get signed URL');
      return null;
    }

    // Save metadata to property_documents table
    const { data: docData, error: docError } = await supabase
      .from('property_documents')
      .insert({
        property_id: options.dossierId,
        document_type: isPdf ? 'document_pdf' : 'property_photo',
        file_path: storagePath,
        file_name: fileName,
        extraction_data: {
          photo_type: options.type,
          caption: options.caption || null,
          angle: options.angle || null,
          pitch: options.pitch || null,
          upload_source: 'user',
          original_filename: options.filename || null
        }
      })
      .select()
      .single();

    if (docError) {
      console.error('Error saving document metadata:', docError);
      // Try to delete the uploaded file
      await supabase.storage.from('property-documents').remove([storagePath]);
      return null;
    }

    return {
      id: docData.id,
      dossierId: options.dossierId,
      url: urlData.signedUrl,
      storagePath,
      type: options.type,
      caption: options.caption,
      angle: options.angle,
      pitch: options.pitch,
      uploadedAt: docData.upload_date,
      filename: options.filename
    };
  } catch (error) {
    console.error('Error uploading property photo:', error);
    return null;
  }
}

/**
 * Get all photos for a dossier
 */
export async function getPropertyPhotos(dossierId: string): Promise<PropertyPhoto[]> {
  try {
    const { data, error } = await supabase
      .from('property_documents')
      .select('id, property_id, file_path, upload_date, extraction_data')
      .eq('property_id', dossierId)
      .in('document_type', ['property_photo', 'document_pdf'])
      .order('upload_date', { ascending: true });

    if (error) {
      console.error('Error fetching photos:', error);
      return [];
    }

    // Get signed URLs for each photo
    const photos: PropertyPhoto[] = [];
    for (const doc of data || []) {
      const { data: urlData } = await supabase.storage
        .from('property-documents')
        .createSignedUrl(doc.file_path, 60 * 60 * 24); // 24h validity

      if (urlData?.signedUrl) {
        const extractionData = doc.extraction_data as Record<string, any> || {};
        photos.push({
          id: doc.id,
          dossierId: doc.property_id,
          url: urlData.signedUrl,
          storagePath: doc.file_path,
          type: extractionData.photo_type || 'personal',
          caption: extractionData.caption,
          angle: extractionData.angle,
          pitch: extractionData.pitch,
          uploadedAt: doc.upload_date,
          filename: extractionData.original_filename
        });
      }
    }

    return photos;
  } catch (error) {
    console.error('Error getting property photos:', error);
    return [];
  }
}

/**
 * Delete a photo from storage and database
 */
export async function deletePropertyPhoto(photoId: string, storagePath: string): Promise<boolean> {
  try {
    // Delete from storage
    const { error: storageError } = await supabase.storage
      .from('property-documents')
      .remove([storagePath]);

    if (storageError) {
      console.error('Error deleting from storage:', storageError);
    }

    // Delete from database
    const { error: dbError } = await supabase
      .from('property_documents')
      .delete()
      .eq('id', photoId);

    if (dbError) {
      console.error('Error deleting from database:', dbError);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error deleting property photo:', error);
    return false;
  }
}

/**
 * Update photo metadata (caption, etc.)
 */
export async function updatePhotoMetadata(
  photoId: string, 
  updates: { caption?: string }
): Promise<boolean> {
  try {
    const { data: existing, error: fetchError } = await supabase
      .from('property_documents')
      .select('extraction_data')
      .eq('id', photoId)
      .single();

    if (fetchError) {
      console.error('Error fetching photo:', fetchError);
      return false;
    }

    const currentData = (existing?.extraction_data as Record<string, any>) || {};
    
    const { error } = await supabase
      .from('property_documents')
      .update({
        extraction_data: {
          ...currentData,
          ...updates
        }
      })
      .eq('id', photoId);

    if (error) {
      console.error('Error updating metadata:', error);
      return false;
    }

    return true;
  } catch (error) {
    console.error('Error updating photo metadata:', error);
    return false;
  }
}

/**
 * Convert base64 data URL to Blob for upload
 */
export function dataURLtoBlob(dataURL: string): Blob {
  const arr = dataURL.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || 'image/jpeg';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
}

/**
 * Get photo count for a dossier
 */
export async function getPhotoCount(dossierId: string): Promise<number> {
  try {
    const { count, error } = await supabase
      .from('property_documents')
      .select('id', { count: 'exact', head: true })
      .eq('property_id', dossierId)
      .eq('document_type', 'property_photo');

    if (error) {
      console.error('Error counting photos:', error);
      return 0;
    }

    return count || 0;
  } catch (error) {
    console.error('Error counting photos:', error);
    return 0;
  }
}
