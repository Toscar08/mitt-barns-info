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
    PostgrestVersion: "14.17"
  }
  public: {
    Tables: {
      account_trials: {
        Row: {
          created_at: string
          ends_at: string
          starts_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          ends_at: string
          starts_at: string
          user_id: string
        }
        Update: {
          created_at?: string
          ends_at?: string
          starts_at?: string
          user_id?: string
        }
        Relationships: []
      }
      activation_codes: {
        Row: {
          amount_cents: number | null
          code: string
          created_at: string
          currency: string | null
          email: string | null
          id: string
          provider: string | null
          provider_reference: string | null
          status: string
          used_at: string | null
          used_by: string | null
          workspace_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount_cents?: number | null
          code: string
          created_at?: string
          currency?: string | null
          email?: string | null
          id?: string
          provider?: string | null
          provider_reference?: string | null
          status?: string
          used_at?: string | null
          used_by?: string | null
          workspace_id?: string | null
        }
        Update: {
          amount_cents?: number | null
          code?: string
          created_at?: string
          currency?: string | null
          email?: string | null
          id?: string
          provider?: string | null
          provider_reference?: string | null
          status?: string
          used_at?: string | null
          used_by?: string | null
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "activation_codes_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_usage: {
        Row: {
          day: string
          requests: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          day: string
          requests?: number
          user_id: string
        }
        Update: {
          day?: string
          requests?: number
          user_id?: string
        }
        Relationships: []
      }
      child_calendars: {
        Row: {
          child_id: string
          created_at: string
          last_synced_at: string | null
          url: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          child_id: string
          created_at?: string
          last_synced_at?: string | null
          url: string
          user_id: string
        }
        Update: {
          child_id?: string
          created_at?: string
          last_synced_at?: string | null
          url?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "child_calendars_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: true
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
        ]
      }
      children: {
        Row: {
          allergies: string | null
          birth_date: string | null
          blood_type: string | null
          care_contacts: string | null
          clothing_size: string | null
          created_at: string
          id: string
          medications: string | null
          name: string
          notes: string | null
          passport_expiry: string | null
          passport_number: string | null
          personal_number: string | null
          school: string | null
          school_class: string | null
          shoe_size: string | null
          updated_at: string
          user_id: string
          workspace_id: string | null
        }
        ComputedFields: never
        Insert: {
          allergies?: string | null
          birth_date?: string | null
          blood_type?: string | null
          care_contacts?: string | null
          clothing_size?: string | null
          created_at?: string
          id?: string
          medications?: string | null
          name: string
          notes?: string | null
          passport_expiry?: string | null
          passport_number?: string | null
          personal_number?: string | null
          school?: string | null
          school_class?: string | null
          shoe_size?: string | null
          updated_at?: string
          user_id: string
          workspace_id?: string | null
        }
        Update: {
          allergies?: string | null
          birth_date?: string | null
          blood_type?: string | null
          care_contacts?: string | null
          clothing_size?: string | null
          created_at?: string
          id?: string
          medications?: string | null
          name?: string
          notes?: string | null
          passport_expiry?: string | null
          passport_number?: string | null
          personal_number?: string | null
          school?: string | null
          school_class?: string | null
          shoe_size?: string | null
          updated_at?: string
          user_id?: string
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "children_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      complimentary_access: {
        Row: {
          granted_at: string
          reason: string
          revoked_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          granted_at?: string
          reason: string
          revoked_at?: string | null
          user_id: string
        }
        Update: {
          granted_at?: string
          reason?: string
          revoked_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      documents: {
        Row: {
          child_id: string
          created_at: string
          id: string
          mime_type: string | null
          name: string
          size_bytes: number | null
          storage_path: string
          user_id: string
          workspace_id: string | null
        }
        ComputedFields: never
        Insert: {
          child_id: string
          created_at?: string
          id?: string
          mime_type?: string | null
          name: string
          size_bytes?: number | null
          storage_path: string
          user_id: string
          workspace_id?: string | null
        }
        Update: {
          child_id?: string
          created_at?: string
          id?: string
          mime_type?: string | null
          name?: string
          size_bytes?: number | null
          storage_path?: string
          user_id?: string
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documents_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      entries: {
        Row: {
          category: string
          child_id: string
          content: string | null
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string
          workspace_id: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          child_id: string
          content?: string | null
          created_at?: string
          id?: string
          title: string
          updated_at?: string
          user_id: string
          workspace_id?: string | null
        }
        Update: {
          category?: string
          child_id?: string
          content?: string | null
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "entries_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "entries_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      launch_campaign: {
        Row: {
          created_at: string
          id: boolean
          started_at: string | null
          started_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: boolean
          started_at?: string | null
          started_by?: string | null
        }
        Update: {
          created_at?: string
          id?: boolean
          started_at?: string | null
          started_by?: string | null
        }
        Relationships: []
      }
      pin_devices: {
        Row: {
          created_at: string
          id: string
          last_used_at: string | null
          secret_hash: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_used_at?: string | null
          secret_hash: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          last_used_at?: string | null
          secret_hash?: string
          user_id?: string
        }
        Relationships: []
      }
      pin_unlocks: {
        Row: {
          created_at: string
          expires_at: string
          session_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          session_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          session_id?: string
          user_id?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          child_id: string
          created_at: string
          done: boolean
          due_at: string | null
          external_uid: string | null
          id: string
          title: string
          updated_at: string
          user_id: string
          workspace_id: string | null
        }
        ComputedFields: never
        Insert: {
          child_id: string
          created_at?: string
          done?: boolean
          due_at?: string | null
          external_uid?: string | null
          id?: string
          title: string
          updated_at?: string
          user_id: string
          workspace_id?: string | null
        }
        Update: {
          child_id?: string
          created_at?: string
          done?: boolean
          due_at?: string | null
          external_uid?: string | null
          id?: string
          title?: string
          updated_at?: string
          user_id?: string
          workspace_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tasks_child_id_fkey"
            columns: ["child_id"]
            isOneToOne: false
            referencedRelation: "children"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      trial_claims: {
        Row: {
          claimed_at: string
          claimed_user_id: string
          identity_hash: string
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string
          claimed_user_id: string
          identity_hash: string
        }
        Update: {
          claimed_at?: string
          claimed_user_id?: string
          identity_hash?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      verified_payments: {
        Row: {
          access_until: string | null
          amount_cents: number
          currency: string
          environment: string
          id: string
          plan: string
          provider: string
          provider_customer: string | null
          provider_reference: string
          provider_subscription: string | null
          revoked_at: string | null
          user_id: string
          verified_at: string
        }
        ComputedFields: never
        Insert: {
          access_until?: string | null
          amount_cents: number
          currency: string
          environment: string
          id?: string
          plan: string
          provider: string
          provider_customer?: string | null
          provider_reference: string
          provider_subscription?: string | null
          revoked_at?: string | null
          user_id: string
          verified_at?: string
        }
        Update: {
          access_until?: string | null
          amount_cents?: number
          currency?: string
          environment?: string
          id?: string
          plan?: string
          provider?: string
          provider_customer?: string | null
          provider_reference?: string
          provider_subscription?: string | null
          revoked_at?: string | null
          user_id?: string
          verified_at?: string
        }
        Relationships: []
      }
      workspace_invites: {
        Row: {
          created_at: string
          expires_at: string
          id: string
          label: string | null
          role: string
          token_hash: string
          used_at: string | null
          used_by: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          id?: string
          label?: string | null
          role: string
          token_hash: string
          used_at?: string | null
          used_by?: string | null
          workspace_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          id?: string
          label?: string | null
          role?: string
          token_hash?: string
          used_at?: string | null
          used_by?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_invites_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_members: {
        Row: {
          created_at: string
          label: string | null
          role: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          label?: string | null
          role: string
          user_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          label?: string | null
          role?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_members_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspaces: {
        Row: {
          activated_at: string
          created_at: string
          display_name: string | null
          id: string
          owner_id: string
          pin_failed_attempts: number
          pin_hash: string | null
          pin_locked_until: string | null
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          activated_at?: string
          created_at?: string
          display_name?: string | null
          id?: string
          owner_id: string
          pin_failed_attempts?: number
          pin_hash?: string | null
          pin_locked_until?: string | null
          slug: string
          updated_at?: string
        }
        Update: {
          activated_at?: string
          created_at?: string
          display_name?: string | null
          id?: string
          owner_id?: string
          pin_failed_attempts?: number
          pin_hash?: string | null
          pin_locked_until?: string | null
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      campaign_access_status: {
        Args: {
          at_time: string
          launch_at: string
          trial_end: string
          verified_paid: boolean
        }
        Returns: string
      }
      can_use_app: { Args: Record<PropertyKey, never>; Returns: boolean }
      claim_launch_trial: { Args: { target_user: string }; Returns: undefined }
      family_open: { Args: { owner: string }; Returns: boolean }
      family_role: { Args: { owner: string }; Returns: string }
      get_my_campaign_access: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      has_account_access: { Args: Record<PropertyKey, never>; Returns: boolean }
      has_paid_access: { Args: { target_user: string }; Returns: boolean }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      my_families: {
        Args: Record<PropertyKey, never>
        Returns: {
          active: boolean
          family_name: string
          owner_id: string
          role: string
          workspace_id: string
        }[]
      }
      pin_unlocked: { Args: Record<PropertyKey, never>; Returns: boolean }
      provision_my_workspace: {
        Args: { new_name?: string; new_slug: string }
        Returns: string
      }
      start_launch_campaign: { Args: { launch_at: string }; Returns: string }
      storage_owner: { Args: { object_name: string }; Returns: string }
      trial_window_eligible: {
        Args: { launch_at: string; registered_at: string }
        Returns: boolean
      }
      use_ai_quota: { Args: { daily_limit: number }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "user"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin", "user"],
    },
  },
} as const
