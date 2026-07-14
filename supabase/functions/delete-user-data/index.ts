import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    
    // Get user from authorization header
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Authorization header required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Create client with user's JWT to verify identity
    const supabaseUser = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY')!, {
      global: { headers: { Authorization: authHeader } }
    });
    
    const { data: { user }, error: userError } = await supabaseUser.auth.getUser();
    
    if (userError || !user) {
      console.error('Authentication error:', userError);
      return new Response(
        JSON.stringify({ error: 'Invalid authentication' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const userId = user.id;
    console.log(`🗑️ Starting GDPR deletion for user: ${userId}`);

    // Use service role client for deletions
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    // 1. Get all dossiers for this user to delete associated storage files
    const { data: dossiers } = await supabaseAdmin
      .from('dossiers_taxe_fonciere')
      .select('id, dpe_file_path')
      .eq('user_id', userId);

    // 2. Delete documents from storage
    if (dossiers && dossiers.length > 0) {
      const dossierIds = dossiers.map(d => d.id);
      
      // Get all property documents
      const { data: documents } = await supabaseAdmin
        .from('property_documents')
        .select('file_path')
        .in('property_id', dossierIds);
      
      // Delete files from property-documents bucket
      if (documents && documents.length > 0) {
        const filePaths = documents.map(d => d.file_path).filter(Boolean);
        if (filePaths.length > 0) {
          await supabaseAdmin.storage.from('property-documents').remove(filePaths);
          console.log(`Deleted ${filePaths.length} property documents`);
        }
      }

      // Delete DPE files from dpe-documents bucket
      const dpePaths = dossiers.map(d => d.dpe_file_path).filter(Boolean);
      if (dpePaths.length > 0) {
        await supabaseAdmin.storage.from('dpe-documents').remove(dpePaths as string[]);
        console.log(`Deleted ${dpePaths.length} DPE documents`);
      }

      // 3. Delete property_documents records
      await supabaseAdmin
        .from('property_documents')
        .delete()
        .in('property_id', dossierIds);

      // 4. Delete tax_analyses records
      await supabaseAdmin
        .from('tax_analyses')
        .delete()
        .in('property_id', dossierIds);

      // 5. Delete case_status records
      await supabaseAdmin
        .from('case_status')
        .delete()
        .in('property_id', dossierIds);
    }

    // 6. Delete user_feedback records
    await supabaseAdmin
      .from('user_feedback')
      .delete()
      .eq('user_id', userId);

    // 7. Delete dossiers_taxe_fonciere records
    await supabaseAdmin
      .from('dossiers_taxe_fonciere')
      .delete()
      .eq('user_id', userId);

    // 8. Delete property_owners records
    await supabaseAdmin
      .from('property_owners')
      .delete()
      .eq('user_id', userId);

    // 9. Delete audit_log records (RGPD: user has right to erasure of their data)
    await supabaseAdmin
      .from('audit_log')
      .delete()
      .eq('user_id', userId);

    // 10. Delete user_consents records
    await supabaseAdmin
      .from('user_consents')
      .delete()
      .eq('user_id', userId);

    // 11. Delete profile
    await supabaseAdmin
      .from('profiles')
      .delete()
      .eq('user_id', userId);

    // 12. Delete the auth user (this will cascade to any remaining references)
    const { error: deleteUserError } = await supabaseAdmin.auth.admin.deleteUser(userId);
    
    if (deleteUserError) {
      console.error('Error deleting auth user:', deleteUserError);
      return new Response(
        JSON.stringify({ error: 'Échec de la suppression du compte. Veuillez réessayer.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`✅ Successfully deleted all data for user: ${userId}`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Toutes vos données ont été supprimées conformément au RGPD',
        deletedItems: {
          dossiers: dossiers?.length || 0,
        }
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in delete-user-data:', error);
    return new Response(
      JSON.stringify({ error: 'Une erreur est survenue lors de la suppression. Veuillez réessayer.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
