export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      admin_alerts: {
        Row: {
          alert_type: string
          context: Json
          created_at: string
          id: string
          resolved: boolean
          resolved_at: string | null
          resolved_by: string | null
          severity: string
        }
        Insert: {
          alert_type?: string
          context?: Json
          created_at?: string
          id?: string
          resolved?: boolean
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
        }
        Update: {
          alert_type?: string
          context?: Json
          created_at?: string
          id?: string
          resolved?: boolean
          resolved_at?: string | null
          resolved_by?: string | null
          severity?: string
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          action: string
          created_at: string
          data: Json
          email: string
          id: string
          ip_address: unknown
          timestamp_utc: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          action: string
          created_at?: string
          data?: Json
          email: string
          id?: string
          ip_address?: unknown
          timestamp_utc?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          action?: string
          created_at?: string
          data?: Json
          email?: string
          id?: string
          ip_address?: unknown
          timestamp_utc?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      case_patterns: {
        Row: {
          average_savings: number
          case_count: number
          created_at: string
          error_type: string
          frequency_score: number
          id: string
          patterns: Json
          recommended_actions: string[] | null
          success_rate: number
          updated_at: string
        }
        Insert: {
          average_savings?: number
          case_count?: number
          created_at?: string
          error_type: string
          frequency_score?: number
          id?: string
          patterns?: Json
          recommended_actions?: string[] | null
          success_rate?: number
          updated_at?: string
        }
        Update: {
          average_savings?: number
          case_count?: number
          created_at?: string
          error_type?: string
          frequency_score?: number
          id?: string
          patterns?: Json
          recommended_actions?: string[] | null
          success_rate?: number
          updated_at?: string
        }
        Relationships: []
      }
      case_status: {
        Row: {
          analysis_id: string | null
          client_amount: number | null
          commission_amount: number | null
          commission_rate: number | null
          contest_reference: string | null
          contest_submitted_date: string | null
          created_at: string
          gain_amount: number | null
          id: string
          invoice_status: string | null
          payment_date: string | null
          payment_processed: boolean | null
          payplug_payment_id: string | null
          property_id: string
          refund_amount: number | null
          status: string
          tax_office_decision: string | null
          tax_office_response_date: string | null
          updated_at: string
        }
        Insert: {
          analysis_id?: string | null
          client_amount?: number | null
          commission_amount?: number | null
          commission_rate?: number | null
          contest_reference?: string | null
          contest_submitted_date?: string | null
          created_at?: string
          gain_amount?: number | null
          id?: string
          invoice_status?: string | null
          payment_date?: string | null
          payment_processed?: boolean | null
          payplug_payment_id?: string | null
          property_id: string
          refund_amount?: number | null
          status?: string
          tax_office_decision?: string | null
          tax_office_response_date?: string | null
          updated_at?: string
        }
        Update: {
          analysis_id?: string | null
          client_amount?: number | null
          commission_amount?: number | null
          commission_rate?: number | null
          contest_reference?: string | null
          contest_submitted_date?: string | null
          created_at?: string
          gain_amount?: number | null
          id?: string
          invoice_status?: string | null
          payment_date?: string | null
          payment_processed?: boolean | null
          payplug_payment_id?: string | null
          property_id?: string
          refund_amount?: number | null
          status?: string
          tax_office_decision?: string | null
          tax_office_response_date?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "case_status_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "tax_analyses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "case_status_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "dossiers_taxe_fonciere"
            referencedColumns: ["id"]
          },
        ]
      }
      centres_impots: {
        Row: {
          adresse_postale: string | null
          code_postal_prefix: string | null
          created_at: string | null
          departement: string
          email_reclamation: string | null
          email_sdif: string | null
          id: string
          nom: string
          telephone: string | null
          updated_at: string | null
        }
        Insert: {
          adresse_postale?: string | null
          code_postal_prefix?: string | null
          created_at?: string | null
          departement: string
          email_reclamation?: string | null
          email_sdif?: string | null
          id?: string
          nom: string
          telephone?: string | null
          updated_at?: string | null
        }
        Update: {
          adresse_postale?: string | null
          code_postal_prefix?: string | null
          created_at?: string | null
          departement?: string
          email_reclamation?: string | null
          email_sdif?: string | null
          id?: string
          nom?: string
          telephone?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      coefficients_actualisation: {
        Row: {
          code_departement: string
          coefficient: number
          nom_departement: string
          source_legale: string
          updated_at: string
        }
        Insert: {
          code_departement: string
          coefficient: number
          nom_departement: string
          source_legale?: string
          updated_at?: string
        }
        Update: {
          code_departement?: string
          coefficient?: number
          nom_departement?: string
          source_legale?: string
          updated_at?: string
        }
        Relationships: []
      }
      coefficients_revalorisation: {
        Row: {
          annee: number
          source_legale: string
          taux_annuel: number
          taux_cumule: number | null
          updated_at: string
        }
        Insert: {
          annee: number
          source_legale?: string
          taux_annuel: number
          taux_cumule?: number | null
          updated_at?: string
        }
        Update: {
          annee?: number
          source_legale?: string
          taux_annuel?: number
          taux_cumule?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      contact_messages: {
        Row: {
          created_at: string | null
          email: string
          id: string
          is_read: boolean | null
          message: string
          name: string
          subject: string | null
        }
        Insert: {
          created_at?: string | null
          email: string
          id?: string
          is_read?: boolean | null
          message: string
          name: string
          subject?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string
          id?: string
          is_read?: boolean | null
          message?: string
          name?: string
          subject?: string | null
        }
        Relationships: []
      }
      document_learning: {
        Row: {
          confidence: number
          created_at: string
          document_type: string
          extracted_rules: Json
          id: string
          processed_at: string
          source: string
          updated_at: string
          validated_by: string | null
        }
        Insert: {
          confidence?: number
          created_at?: string
          document_type: string
          extracted_rules?: Json
          id?: string
          processed_at?: string
          source: string
          updated_at?: string
          validated_by?: string | null
        }
        Update: {
          confidence?: number
          created_at?: string
          document_type?: string
          extracted_rules?: Json
          id?: string
          processed_at?: string
          source?: string
          updated_at?: string
          validated_by?: string | null
        }
        Relationships: []
      }
      dossier_status_history: {
        Row: {
          changed_by: string | null
          changed_by_type: string
          created_at: string
          dossier_id: string
          from_status: string | null
          id: string
          metadata: Json | null
          reason: string | null
          to_status: string
        }
        Insert: {
          changed_by?: string | null
          changed_by_type?: string
          created_at?: string
          dossier_id: string
          from_status?: string | null
          id?: string
          metadata?: Json | null
          reason?: string | null
          to_status: string
        }
        Update: {
          changed_by?: string | null
          changed_by_type?: string
          created_at?: string
          dossier_id?: string
          from_status?: string | null
          id?: string
          metadata?: Json | null
          reason?: string | null
          to_status?: string
        }
        Relationships: [
          {
            foreignKeyName: "dossier_status_history_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers_taxe_fonciere"
            referencedColumns: ["id"]
          },
        ]
      }
      dossiers_taxe_fonciere: {
        Row: {
          address: string
          annexe_surfaces: Json | null
          annexes_area: number | null
          auto_retrieve_documents: boolean | null
          baignoires: number | null
          bathrooms: number | null
          bidets: number | null
          caractere_architectural: string | null
          city: string
          created_at: string
          current_tax_amount: number
          dimension_pieces: string | null
          dpe_extracted_data: Json | null
          dpe_file_path: string | null
          email: string
          email_verified: boolean | null
          etat_construction: string | null
          etat_entretien: string | null
          has_dpe: boolean | null
          has_electricity: boolean | null
          has_garbage_chute: boolean | null
          has_gas: boolean | null
          has_heated_rooms: boolean | null
          has_jardin: boolean | null
          has_sewer: boolean | null
          has_shower: boolean | null
          has_sink: boolean | null
          has_water: boolean | null
          has_wc: boolean | null
          id: string
          impression_ensemble: string | null
          living_area: number | null
          mandate_pdf_path: string | null
          piece_reception: boolean | null
          postal_code: string
          property_type: string
          situation_particuliere: string | null
          status: string | null
          tax_year: number
          toilets: number | null
          updated_at: string
          user_id: string | null
          verification_token: string | null
          verification_token_expires_at: string | null
        }
        Insert: {
          address: string
          annexe_surfaces?: Json | null
          annexes_area?: number | null
          auto_retrieve_documents?: boolean | null
          baignoires?: number | null
          bathrooms?: number | null
          bidets?: number | null
          caractere_architectural?: string | null
          city: string
          created_at?: string
          current_tax_amount: number
          dimension_pieces?: string | null
          dpe_extracted_data?: Json | null
          dpe_file_path?: string | null
          email: string
          email_verified?: boolean | null
          etat_construction?: string | null
          etat_entretien?: string | null
          has_dpe?: boolean | null
          has_electricity?: boolean | null
          has_garbage_chute?: boolean | null
          has_gas?: boolean | null
          has_heated_rooms?: boolean | null
          has_jardin?: boolean | null
          has_sewer?: boolean | null
          has_shower?: boolean | null
          has_sink?: boolean | null
          has_water?: boolean | null
          has_wc?: boolean | null
          id?: string
          impression_ensemble?: string | null
          living_area?: number | null
          mandate_pdf_path?: string | null
          piece_reception?: boolean | null
          postal_code: string
          property_type: string
          situation_particuliere?: string | null
          status?: string | null
          tax_year?: number
          toilets?: number | null
          updated_at?: string
          user_id?: string | null
          verification_token?: string | null
          verification_token_expires_at?: string | null
        }
        Update: {
          address?: string
          annexe_surfaces?: Json | null
          annexes_area?: number | null
          auto_retrieve_documents?: boolean | null
          baignoires?: number | null
          bathrooms?: number | null
          bidets?: number | null
          caractere_architectural?: string | null
          city?: string
          created_at?: string
          current_tax_amount?: number
          dimension_pieces?: string | null
          dpe_extracted_data?: Json | null
          dpe_file_path?: string | null
          email?: string
          email_verified?: boolean | null
          etat_construction?: string | null
          etat_entretien?: string | null
          has_dpe?: boolean | null
          has_electricity?: boolean | null
          has_garbage_chute?: boolean | null
          has_gas?: boolean | null
          has_heated_rooms?: boolean | null
          has_jardin?: boolean | null
          has_sewer?: boolean | null
          has_shower?: boolean | null
          has_sink?: boolean | null
          has_water?: boolean | null
          has_wc?: boolean | null
          id?: string
          impression_ensemble?: string | null
          living_area?: number | null
          mandate_pdf_path?: string | null
          piece_reception?: boolean | null
          postal_code?: string
          property_type?: string
          situation_particuliere?: string | null
          status?: string | null
          tax_year?: number
          toilets?: number | null
          updated_at?: string
          user_id?: string | null
          verification_token?: string | null
          verification_token_expires_at?: string | null
        }
        Relationships: []
      }
      fiscal_rules: {
        Row: {
          applicable_regions: string[] | null
          category: string
          conditions: Json
          confidence: number
          created_at: string
          formula: string | null
          id: string
          is_active: boolean
          rule_description: string
          rule_id: string
          source: string
          updated_at: string
          year_from: number | null
          year_to: number | null
        }
        Insert: {
          applicable_regions?: string[] | null
          category: string
          conditions?: Json
          confidence?: number
          created_at?: string
          formula?: string | null
          id?: string
          is_active?: boolean
          rule_description: string
          rule_id: string
          source: string
          updated_at?: string
          year_from?: number | null
          year_to?: number | null
        }
        Update: {
          applicable_regions?: string[] | null
          category?: string
          conditions?: Json
          confidence?: number
          created_at?: string
          formula?: string | null
          id?: string
          is_active?: boolean
          rule_description?: string
          rule_id?: string
          source?: string
          updated_at?: string
          year_from?: number | null
          year_to?: number | null
        }
        Relationships: []
      }
      learning_metrics: {
        Row: {
          context: Json | null
          date_recorded: string
          id: string
          metric_type: string
          metric_value: number
        }
        Insert: {
          context?: Json | null
          date_recorded?: string
          id?: string
          metric_type: string
          metric_value: number
        }
        Update: {
          context?: Json | null
          date_recorded?: string
          id?: string
          metric_type?: string
          metric_value?: number
        }
        Relationships: []
      }
      notification_templates: {
        Row: {
          created_at: string
          email_subject: string
          email_template: string
          id: string
          is_active: boolean
          send_delay_minutes: number | null
          sms_template: string | null
          status_trigger: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          email_subject: string
          email_template: string
          id?: string
          is_active?: boolean
          send_delay_minutes?: number | null
          sms_template?: string | null
          status_trigger: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          email_subject?: string
          email_template?: string
          id?: string
          is_active?: boolean
          send_delay_minutes?: number | null
          sms_template?: string | null
          status_trigger?: string
          updated_at?: string
        }
        Relationships: []
      }
      owner_details: {
        Row: {
          adresse_fiscale: string | null
          annee_acquisition: number | null
          card_last_four: string | null
          card_token: string | null
          civilite: string
          contract_accepted: boolean | null
          contract_signature_ip: string | null
          contract_signed_at: string | null
          created_at: string | null
          date_naissance: string
          dossier_id: string
          iban: string | null
          iban_last_four: string | null
          id: string
          mandate_accepted: boolean | null
          mandate_signature_ip: string | null
          mandate_signed_at: string | null
          mandate_status: string | null
          nom: string | null
          numero_avis_taxe: string | null
          numero_fiscal: string
          payplug_customer_id: string | null
          prenom: string | null
          sepa_mandate_accepted: boolean
          sepa_mandate_signed_at: string | null
          statut_propriete: string
          telephone: string | null
          updated_at: string | null
          user_id: string
        }
        Insert: {
          adresse_fiscale?: string | null
          annee_acquisition?: number | null
          card_last_four?: string | null
          card_token?: string | null
          civilite: string
          contract_accepted?: boolean | null
          contract_signature_ip?: string | null
          contract_signed_at?: string | null
          created_at?: string | null
          date_naissance: string
          dossier_id: string
          iban?: string | null
          iban_last_four?: string | null
          id?: string
          mandate_accepted?: boolean | null
          mandate_signature_ip?: string | null
          mandate_signed_at?: string | null
          mandate_status?: string | null
          nom?: string | null
          numero_avis_taxe?: string | null
          numero_fiscal: string
          payplug_customer_id?: string | null
          prenom?: string | null
          sepa_mandate_accepted?: boolean
          sepa_mandate_signed_at?: string | null
          statut_propriete: string
          telephone?: string | null
          updated_at?: string | null
          user_id: string
        }
        Update: {
          adresse_fiscale?: string | null
          annee_acquisition?: number | null
          card_last_four?: string | null
          card_token?: string | null
          civilite?: string
          contract_accepted?: boolean | null
          contract_signature_ip?: string | null
          contract_signed_at?: string | null
          created_at?: string | null
          date_naissance?: string
          dossier_id?: string
          iban?: string | null
          iban_last_four?: string | null
          id?: string
          mandate_accepted?: boolean | null
          mandate_signature_ip?: string | null
          mandate_signed_at?: string | null
          mandate_status?: string | null
          nom?: string | null
          numero_avis_taxe?: string | null
          numero_fiscal?: string
          payplug_customer_id?: string | null
          prenom?: string | null
          sepa_mandate_accepted?: boolean
          sepa_mandate_signed_at?: string | null
          statut_propriete?: string
          telephone?: string | null
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "owner_details_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: true
            referencedRelation: "dossiers_taxe_fonciere"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          email: string | null
          first_name: string | null
          id: string
          last_name: string | null
          phone: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          email?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          first_name?: string | null
          id?: string
          last_name?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      property_documents: {
        Row: {
          document_type: string
          extraction_data: Json | null
          file_name: string
          file_path: string
          file_size: number | null
          id: string
          mime_type: string | null
          processed: boolean | null
          property_id: string
          upload_date: string
        }
        Insert: {
          document_type: string
          extraction_data?: Json | null
          file_name: string
          file_path: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          processed?: boolean | null
          property_id: string
          upload_date?: string
        }
        Update: {
          document_type?: string
          extraction_data?: Json | null
          file_name?: string
          file_path?: string
          file_size?: number | null
          id?: string
          mime_type?: string | null
          processed?: boolean | null
          property_id?: string
          upload_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_documents_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "dossiers_taxe_fonciere"
            referencedColumns: ["id"]
          },
        ]
      }
      property_owners: {
        Row: {
          address: string
          annexes_area: number | null
          auto_retrieve_documents: boolean | null
          bathrooms: number | null
          city: string
          created_at: string
          current_tax_amount: number
          id: string
          living_area: number | null
          postal_code: string
          property_type: string
          tax_year: number
          toilets: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          address: string
          annexes_area?: number | null
          auto_retrieve_documents?: boolean | null
          bathrooms?: number | null
          city: string
          created_at?: string
          current_tax_amount: number
          id?: string
          living_area?: number | null
          postal_code: string
          property_type: string
          tax_year?: number
          toilets?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string
          annexes_area?: number | null
          auto_retrieve_documents?: boolean | null
          bathrooms?: number | null
          city?: string
          created_at?: string
          current_tax_amount?: number
          id?: string
          living_area?: number | null
          postal_code?: string
          property_type?: string
          tax_year?: number
          toilets?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      reclamation_packages: {
        Row: {
          arguments_principaux: string[] | null
          checklist: Json | null
          created_at: string | null
          dossier_complet_pdf_path: string | null
          dossier_id: string | null
          ecart_estime: number | null
          generation_error: string | null
          generation_status: string | null
          id: string
          missing_documents: string[] | null
          nombre_photos: number | null
          pourcentage_ecart: number | null
          ready_to_send: boolean | null
          reclamation_id: string | null
          rejected_at: string | null
          rejected_by: string | null
          rejection_reason: string | null
          rejection_status: string | null
          send_error: string | null
          sent_at: string | null
          sent_by: string | null
          taxe_actuelle: number | null
          taxe_estimee: number | null
          updated_at: string | null
          validated_at: string | null
          validated_by: string | null
        }
        Insert: {
          arguments_principaux?: string[] | null
          checklist?: Json | null
          created_at?: string | null
          dossier_complet_pdf_path?: string | null
          dossier_id?: string | null
          ecart_estime?: number | null
          generation_error?: string | null
          generation_status?: string | null
          id?: string
          missing_documents?: string[] | null
          nombre_photos?: number | null
          pourcentage_ecart?: number | null
          ready_to_send?: boolean | null
          reclamation_id?: string | null
          rejected_at?: string | null
          rejected_by?: string | null
          rejection_reason?: string | null
          rejection_status?: string | null
          send_error?: string | null
          sent_at?: string | null
          sent_by?: string | null
          taxe_actuelle?: number | null
          taxe_estimee?: number | null
          updated_at?: string | null
          validated_at?: string | null
          validated_by?: string | null
        }
        Update: {
          arguments_principaux?: string[] | null
          checklist?: Json | null
          created_at?: string | null
          dossier_complet_pdf_path?: string | null
          dossier_id?: string | null
          ecart_estime?: number | null
          generation_error?: string | null
          generation_status?: string | null
          id?: string
          missing_documents?: string[] | null
          nombre_photos?: number | null
          pourcentage_ecart?: number | null
          ready_to_send?: boolean | null
          reclamation_id?: string | null
          rejected_at?: string | null
          rejected_by?: string | null
          rejection_reason?: string | null
          rejection_status?: string | null
          send_error?: string | null
          sent_at?: string | null
          sent_by?: string | null
          taxe_actuelle?: number | null
          taxe_estimee?: number | null
          updated_at?: string | null
          validated_at?: string | null
          validated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reclamation_packages_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers_taxe_fonciere"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reclamation_packages_reclamation_id_fkey"
            columns: ["reclamation_id"]
            isOneToOne: false
            referencedRelation: "reclamations"
            referencedColumns: ["id"]
          },
        ]
      }
      reclamations: {
        Row: {
          ar24_id: string | null
          centre_impots_id: string | null
          commission_calculee: number | null
          commission_payee: boolean | null
          created_at: string | null
          date_envoi: string | null
          date_reponse: string | null
          derniere_relance_at: string | null
          dossier_id: string | null
          email_destinataire: string | null
          id: string
          mandate_pdf_path: string | null
          mode_envoi: string | null
          montant_degrevement: number | null
          notes: string | null
          numero_dossier_sip: string | null
          pause_relance_raison: string | null
          prochaine_relance_at: string | null
          reclamation_pdf_path: string | null
          reference_interne: string
          relance_count: number | null
          relance_phase: number | null
          relances_en_pause: boolean | null
          statut: string | null
          updated_at: string | null
        }
        Insert: {
          ar24_id?: string | null
          centre_impots_id?: string | null
          commission_calculee?: number | null
          commission_payee?: boolean | null
          created_at?: string | null
          date_envoi?: string | null
          date_reponse?: string | null
          derniere_relance_at?: string | null
          dossier_id?: string | null
          email_destinataire?: string | null
          id?: string
          mandate_pdf_path?: string | null
          mode_envoi?: string | null
          montant_degrevement?: number | null
          notes?: string | null
          numero_dossier_sip?: string | null
          pause_relance_raison?: string | null
          prochaine_relance_at?: string | null
          reclamation_pdf_path?: string | null
          reference_interne: string
          relance_count?: number | null
          relance_phase?: number | null
          relances_en_pause?: boolean | null
          statut?: string | null
          updated_at?: string | null
        }
        Update: {
          ar24_id?: string | null
          centre_impots_id?: string | null
          commission_calculee?: number | null
          commission_payee?: boolean | null
          created_at?: string | null
          date_envoi?: string | null
          date_reponse?: string | null
          derniere_relance_at?: string | null
          dossier_id?: string | null
          email_destinataire?: string | null
          id?: string
          mandate_pdf_path?: string | null
          mode_envoi?: string | null
          montant_degrevement?: number | null
          notes?: string | null
          numero_dossier_sip?: string | null
          pause_relance_raison?: string | null
          prochaine_relance_at?: string | null
          reclamation_pdf_path?: string | null
          reference_interne?: string
          relance_count?: number | null
          relance_phase?: number | null
          relances_en_pause?: boolean | null
          statut?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reclamations_centre_impots_id_fkey"
            columns: ["centre_impots_id"]
            isOneToOne: false
            referencedRelation: "centres_impots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reclamations_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers_taxe_fonciere"
            referencedColumns: ["id"]
          },
        ]
      }
      tax_analyses: {
        Row: {
          analysis_date: string
          cadastral_zone: string | null
          comfort_coefficient: number | null
          contest_probability: number | null
          dependencies_coefficient: number | null
          dpe_energy_consumption: number | null
          dpe_rating: string | null
          dvf_average_price: number | null
          id: string
          insee_socio_score: number | null
          location_coefficient: number | null
          modern_rental_estimate: number | null
          overpayment_amount: number | null
          overpayment_percentage: number | null
          property_id: string
          reference_rental_1970: number | null
          state_coefficient: number | null
          status: string
          street_view_analysis: Json | null
          vlc_1970: number | null
          vlc_modern: number | null
          weighted_surface: number | null
        }
        Insert: {
          analysis_date?: string
          cadastral_zone?: string | null
          comfort_coefficient?: number | null
          contest_probability?: number | null
          dependencies_coefficient?: number | null
          dpe_energy_consumption?: number | null
          dpe_rating?: string | null
          dvf_average_price?: number | null
          id?: string
          insee_socio_score?: number | null
          location_coefficient?: number | null
          modern_rental_estimate?: number | null
          overpayment_amount?: number | null
          overpayment_percentage?: number | null
          property_id: string
          reference_rental_1970?: number | null
          state_coefficient?: number | null
          status?: string
          street_view_analysis?: Json | null
          vlc_1970?: number | null
          vlc_modern?: number | null
          weighted_surface?: number | null
        }
        Update: {
          analysis_date?: string
          cadastral_zone?: string | null
          comfort_coefficient?: number | null
          contest_probability?: number | null
          dependencies_coefficient?: number | null
          dpe_energy_consumption?: number | null
          dpe_rating?: string | null
          dvf_average_price?: number | null
          id?: string
          insee_socio_score?: number | null
          location_coefficient?: number | null
          modern_rental_estimate?: number | null
          overpayment_amount?: number | null
          overpayment_percentage?: number | null
          property_id?: string
          reference_rental_1970?: number | null
          state_coefficient?: number | null
          status?: string
          street_view_analysis?: Json | null
          vlc_1970?: number | null
          vlc_modern?: number | null
          weighted_surface?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "tax_analyses_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "dossiers_taxe_fonciere"
            referencedColumns: ["id"]
          },
        ]
      }
      tax_responses: {
        Row: {
          action_taken: string | null
          ai_summary: string | null
          attachments_paths: string[] | null
          body_html: string | null
          body_text: string | null
          classification: string | null
          confidence_score: number | null
          created_at: string
          dossier_id: string | null
          extracted_amount: number | null
          from_email: string
          id: string
          processed_at: string | null
          raw_payload: Json | null
          received_at: string
          reclamation_id: string | null
          requires_manual_review: boolean
          subject: string | null
          updated_at: string
        }
        Insert: {
          action_taken?: string | null
          ai_summary?: string | null
          attachments_paths?: string[] | null
          body_html?: string | null
          body_text?: string | null
          classification?: string | null
          confidence_score?: number | null
          created_at?: string
          dossier_id?: string | null
          extracted_amount?: number | null
          from_email: string
          id?: string
          processed_at?: string | null
          raw_payload?: Json | null
          received_at?: string
          reclamation_id?: string | null
          requires_manual_review?: boolean
          subject?: string | null
          updated_at?: string
        }
        Update: {
          action_taken?: string | null
          ai_summary?: string | null
          attachments_paths?: string[] | null
          body_html?: string | null
          body_text?: string | null
          classification?: string | null
          confidence_score?: number | null
          created_at?: string
          dossier_id?: string | null
          extracted_amount?: number | null
          from_email?: string
          id?: string
          processed_at?: string | null
          raw_payload?: Json | null
          received_at?: string
          reclamation_id?: string | null
          requires_manual_review?: boolean
          subject?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tax_responses_dossier_id_fkey"
            columns: ["dossier_id"]
            isOneToOne: false
            referencedRelation: "dossiers_taxe_fonciere"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tax_responses_reclamation_id_fkey"
            columns: ["reclamation_id"]
            isOneToOne: false
            referencedRelation: "reclamations"
            referencedColumns: ["id"]
          },
        ]
      }
      user_consents: {
        Row: {
          consent_type: string
          consent_version: string
          consented_at: string
          id: string
          ip_address: unknown
          user_agent: string | null
          user_id: string
        }
        Insert: {
          consent_type: string
          consent_version: string
          consented_at?: string
          id?: string
          ip_address?: unknown
          user_agent?: string | null
          user_id: string
        }
        Update: {
          consent_type?: string
          consent_version?: string
          consented_at?: string
          id?: string
          ip_address?: unknown
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      user_feedback: {
        Row: {
          actual_savings: number | null
          analysis_id: string
          comments: string | null
          contestation_outcome: boolean | null
          created_at: string
          feedback_type: string
          id: string
          rating: number
          user_id: string
        }
        Insert: {
          actual_savings?: number | null
          analysis_id: string
          comments?: string | null
          contestation_outcome?: boolean | null
          created_at?: string
          feedback_type: string
          id?: string
          rating: number
          user_id: string
        }
        Update: {
          actual_savings?: number | null
          analysis_id?: string
          comments?: string | null
          contestation_outcome?: boolean | null
          created_at?: string
          feedback_type?: string
          id?: string
          rating?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_feedback_analysis_id_fkey"
            columns: ["analysis_id"]
            isOneToOne: false
            referencedRelation: "tax_analyses"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      vlc_parametres_calcul: {
        Row: {
          code: string
          groupe: string
          id: number
          libelle: string | null
          source_legale: string | null
          valeur: number
        }
        Insert: {
          code: string
          groupe: string
          id?: number
          libelle?: string | null
          source_legale?: string | null
          valeur: number
        }
        Update: {
          code?: string
          groupe?: string
          id?: number
          libelle?: string | null
          source_legale?: string | null
          valeur?: number
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
