import { supabase } from "@/integrations/supabase/client";

export interface AuditLogEntry {
  action: string;
  data: Record<string, unknown>;
}

export class AuditService {
  /**
   * Log an action for probatory purposes.
   * Writes via the log-audit-action Edge Function (service_role) to prevent
   * client-side tampering of the audit trail.
   */
  static async logAction(action: string, data: Record<string, unknown>): Promise<void> {
    try {
      // Skip silently if no valid session — audit log requires authentication
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData?.session?.access_token) {
        console.debug(`[audit] Skipped '${action}' — no active session`);
        return;
      }

      const { error } = await supabase.functions.invoke("log-audit-action", {
        body: { action, data },
      });

      if (error) {
        console.error("Error logging audit action:", error);
      } else {
        console.log(`✅ Action logged: ${action}`);
      }
    } catch (error) {
      console.error("Failed to log audit action:", error);
    }
  }

  /**
   * Get audit logs for the current user (read-only, RLS-scoped).
   */
  static async getUserAuditLogs(limit = 50): Promise<unknown[]> {
    try {
      const { data, error } = await supabase
        .from("audit_log")
        .select("*")
        .order("timestamp_utc", { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data ?? [];
    } catch (error) {
      console.error("Error fetching audit logs:", error);
      return [];
    }
  }

  static formatTimestamp(timestamp: string): string {
    return new Date(timestamp).toLocaleString("fr-FR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "UTC",
      timeZoneName: "short",
    });
  }
}
