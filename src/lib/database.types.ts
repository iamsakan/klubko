export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      attendance: {
        Row: {
          event_id: string;
          note: string | null;
          player_id: string;
          recorded_at: string;
          recorded_by: string | null;
          status: Database['public']['Enums']['attendance_status'];
        };
        ComputedFields: never;
        Insert: {
          event_id: string;
          note?: string | null;
          player_id: string;
          recorded_at?: string;
          recorded_by?: string | null;
          status: Database['public']['Enums']['attendance_status'];
        };
        Update: {
          event_id?: string;
          note?: string | null;
          player_id?: string;
          recorded_at?: string;
          recorded_by?: string | null;
          status?: Database['public']['Enums']['attendance_status'];
        };
        Relationships: [
          {
            foreignKeyName: 'attendance_event_id_fkey';
            columns: ['event_id'];
            isOneToOne: false;
            referencedRelation: 'events';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'attendance_player_id_fkey';
            columns: ['player_id'];
            isOneToOne: false;
            referencedRelation: 'players';
            referencedColumns: ['id'];
          },
        ];
      };
      club_join_codes: {
        Row: {
          club_id: string;
          code: string;
          created_at: string;
          role: Database['public']['Enums']['club_role'];
        };
        ComputedFields: never;
        Insert: {
          club_id: string;
          code?: string;
          created_at?: string;
          role: Database['public']['Enums']['club_role'];
        };
        Update: {
          club_id?: string;
          code?: string;
          created_at?: string;
          role?: Database['public']['Enums']['club_role'];
        };
        Relationships: [
          {
            foreignKeyName: 'club_join_codes_club_id_fkey';
            columns: ['club_id'];
            isOneToOne: false;
            referencedRelation: 'clubs';
            referencedColumns: ['id'];
          },
        ];
      };
      club_members: {
        Row: {
          club_id: string;
          created_at: string;
          role: Database['public']['Enums']['club_role'];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          club_id: string;
          created_at?: string;
          role: Database['public']['Enums']['club_role'];
          user_id: string;
        };
        Update: {
          club_id?: string;
          created_at?: string;
          role?: Database['public']['Enums']['club_role'];
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'club_members_club_id_fkey';
            columns: ['club_id'];
            isOneToOne: false;
            referencedRelation: 'clubs';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'club_members_profile_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      clubs: {
        Row: {
          city: string | null;
          created_at: string;
          created_by: string | null;
          id: string;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          city?: string | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          name: string;
        };
        Update: {
          city?: string | null;
          created_at?: string;
          created_by?: string | null;
          id?: string;
          name?: string;
        };
        Relationships: [];
      };
      event_responses: {
        Row: {
          coming: boolean;
          event_id: string;
          player_id: string;
          reason: string | null;
          responded_at: string;
          responded_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          coming: boolean;
          event_id: string;
          player_id: string;
          reason?: string | null;
          responded_at?: string;
          responded_by?: string | null;
        };
        Update: {
          coming?: boolean;
          event_id?: string;
          player_id?: string;
          reason?: string | null;
          responded_at?: string;
          responded_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'event_responses_event_id_fkey';
            columns: ['event_id'];
            isOneToOne: false;
            referencedRelation: 'events';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'event_responses_player_id_fkey';
            columns: ['player_id'];
            isOneToOne: false;
            referencedRelation: 'players';
            referencedColumns: ['id'];
          },
        ];
      };
      events: {
        Row: {
          cancelled: boolean;
          club_id: string;
          created_at: string;
          created_by: string | null;
          ends_at: string | null;
          id: string;
          location: string | null;
          notes: string | null;
          starts_at: string;
          team_id: string;
          title: string;
          type: Database['public']['Enums']['event_type'];
        };
        ComputedFields: never;
        Insert: {
          cancelled?: boolean;
          club_id: string;
          created_at?: string;
          created_by?: string | null;
          ends_at?: string | null;
          id?: string;
          location?: string | null;
          notes?: string | null;
          starts_at: string;
          team_id: string;
          title: string;
          type?: Database['public']['Enums']['event_type'];
        };
        Update: {
          cancelled?: boolean;
          club_id?: string;
          created_at?: string;
          created_by?: string | null;
          ends_at?: string | null;
          id?: string;
          location?: string | null;
          notes?: string | null;
          starts_at?: string;
          team_id?: string;
          title?: string;
          type?: Database['public']['Enums']['event_type'];
        };
        Relationships: [
          {
            foreignKeyName: 'events_team_id_club_id_fkey';
            columns: ['team_id', 'club_id'];
            isOneToOne: false;
            referencedRelation: 'teams';
            referencedColumns: ['id', 'club_id'];
          },
        ];
      };
      exercise_results: {
        Row: {
          created_at: string;
          exercise_id: string;
          id: string;
          measured_on: string;
          note: string | null;
          player_id: string;
          recorded_by: string | null;
          value: number;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          exercise_id: string;
          id?: string;
          measured_on?: string;
          note?: string | null;
          player_id: string;
          recorded_by?: string | null;
          value: number;
        };
        Update: {
          created_at?: string;
          exercise_id?: string;
          id?: string;
          measured_on?: string;
          note?: string | null;
          player_id?: string;
          recorded_by?: string | null;
          value?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'exercise_results_exercise_id_fkey';
            columns: ['exercise_id'];
            isOneToOne: false;
            referencedRelation: 'exercises';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'exercise_results_player_id_fkey';
            columns: ['player_id'];
            isOneToOne: false;
            referencedRelation: 'players';
            referencedColumns: ['id'];
          },
        ];
      };
      exercises: {
        Row: {
          club_id: string;
          created_at: string;
          description: string | null;
          higher_is_better: boolean;
          id: string;
          name: string;
          unit: string;
        };
        ComputedFields: never;
        Insert: {
          club_id: string;
          created_at?: string;
          description?: string | null;
          higher_is_better?: boolean;
          id?: string;
          name: string;
          unit: string;
        };
        Update: {
          club_id?: string;
          created_at?: string;
          description?: string | null;
          higher_is_better?: boolean;
          id?: string;
          name?: string;
          unit?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'exercises_club_id_fkey';
            columns: ['club_id'];
            isOneToOne: false;
            referencedRelation: 'clubs';
            referencedColumns: ['id'];
          },
        ];
      };
      invoices: {
        Row: {
          amount_cents: number;
          club_id: string;
          created_at: string;
          created_by: string | null;
          description: string;
          due_on: string;
          id: string;
          paid_at: string | null;
          player_id: string;
          status: Database['public']['Enums']['invoice_status'];
        };
        ComputedFields: never;
        Insert: {
          amount_cents: number;
          club_id: string;
          created_at?: string;
          created_by?: string | null;
          description: string;
          due_on: string;
          id?: string;
          paid_at?: string | null;
          player_id: string;
          status?: Database['public']['Enums']['invoice_status'];
        };
        Update: {
          amount_cents?: number;
          club_id?: string;
          created_at?: string;
          created_by?: string | null;
          description?: string;
          due_on?: string;
          id?: string;
          paid_at?: string | null;
          player_id?: string;
          status?: Database['public']['Enums']['invoice_status'];
        };
        Relationships: [
          {
            foreignKeyName: 'invoices_club_id_fkey';
            columns: ['club_id'];
            isOneToOne: false;
            referencedRelation: 'clubs';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'invoices_player_id_fkey';
            columns: ['player_id'];
            isOneToOne: false;
            referencedRelation: 'players';
            referencedColumns: ['id'];
          },
        ];
      };
      notifications: {
        Row: {
          body: string;
          club_id: string;
          created_at: string;
          created_by: string | null;
          event_id: string | null;
          id: string;
          read_at: string | null;
          title: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          body?: string;
          club_id: string;
          created_at?: string;
          created_by?: string | null;
          event_id?: string | null;
          id?: string;
          read_at?: string | null;
          title: string;
          user_id: string;
        };
        Update: {
          body?: string;
          club_id?: string;
          created_at?: string;
          created_by?: string | null;
          event_id?: string | null;
          id?: string;
          read_at?: string | null;
          title?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'notifications_club_id_fkey';
            columns: ['club_id'];
            isOneToOne: false;
            referencedRelation: 'clubs';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'notifications_event_id_fkey';
            columns: ['event_id'];
            isOneToOne: false;
            referencedRelation: 'events';
            referencedColumns: ['id'];
          },
        ];
      };
      player_guardians: {
        Row: {
          created_at: string;
          player_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          player_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          player_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'player_guardians_player_id_fkey';
            columns: ['player_id'];
            isOneToOne: false;
            referencedRelation: 'players';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'player_guardians_profile_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      players: {
        Row: {
          birth_date: string | null;
          club_id: string;
          created_at: string;
          first_name: string;
          guardian_consent_at: string | null;
          id: string;
          jersey_number: number | null;
          last_name: string;
          team_id: string | null;
        };
        ComputedFields: never;
        Insert: {
          birth_date?: string | null;
          club_id: string;
          created_at?: string;
          first_name: string;
          guardian_consent_at?: string | null;
          id?: string;
          jersey_number?: number | null;
          last_name: string;
          team_id?: string | null;
        };
        Update: {
          birth_date?: string | null;
          club_id?: string;
          created_at?: string;
          first_name?: string;
          guardian_consent_at?: string | null;
          id?: string;
          jersey_number?: number | null;
          last_name?: string;
          team_id?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'players_club_id_fkey';
            columns: ['club_id'];
            isOneToOne: false;
            referencedRelation: 'clubs';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'players_team_id_club_id_fkey';
            columns: ['team_id', 'club_id'];
            isOneToOne: false;
            referencedRelation: 'teams';
            referencedColumns: ['id', 'club_id'];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          email: string;
          full_name: string;
          id: string;
          phone: string | null;
          terms_accepted_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          email?: string;
          full_name?: string;
          id: string;
          phone?: string | null;
          terms_accepted_at?: string | null;
        };
        Update: {
          created_at?: string;
          email?: string;
          full_name?: string;
          id?: string;
          phone?: string | null;
          terms_accepted_at?: string | null;
        };
        Relationships: [];
      };
      push_tokens: {
        Row: {
          created_at: string;
          platform: string;
          token: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          platform: string;
          token: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          platform?: string;
          token?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      team_coaches: {
        Row: {
          created_at: string;
          team_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          team_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          team_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'team_coaches_profile_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'team_coaches_team_id_fkey';
            columns: ['team_id'];
            isOneToOne: false;
            referencedRelation: 'teams';
            referencedColumns: ['id'];
          },
        ];
      };
      teams: {
        Row: {
          age_group: string | null;
          club_id: string;
          color: string;
          created_at: string;
          id: string;
          name: string;
        };
        ComputedFields: never;
        Insert: {
          age_group?: string | null;
          club_id: string;
          color?: string;
          created_at?: string;
          id?: string;
          name: string;
        };
        Update: {
          age_group?: string | null;
          club_id?: string;
          color?: string;
          created_at?: string;
          id?: string;
          name?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'teams_club_id_fkey';
            columns: ['club_id'];
            isOneToOne: false;
            referencedRelation: 'clubs';
            referencedColumns: ['id'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      can_manage_event: { Args: { p_event_id: string }; Returns: boolean };
      can_manage_player: { Args: { p_player_id: string }; Returns: boolean };
      create_club: { Args: { p_city?: string; p_name: string }; Returns: string };
      is_club_admin: { Args: { p_club_id: string }; Returns: boolean };
      is_club_member: { Args: { p_club_id: string }; Returns: boolean };
      is_coach_of_team: { Args: { p_team_id: string }; Returns: boolean };
      is_guardian_of_player: { Args: { p_player_id: string }; Returns: boolean };
      join_club: { Args: { p_code: string }; Returns: string };
      link_guardian: { Args: { p_email: string; p_player_id: string }; Returns: undefined };
      regenerate_join_code: {
        Args: { p_club_id: string; p_role: Database['public']['Enums']['club_role'] };
        Returns: string;
      };
    };
    Enums: {
      attendance_status: 'prisoten' | 'zamuda' | 'opravicen' | 'odsoten';
      club_role: 'admin' | 'trener' | 'stars';
      event_type: 'trening' | 'tekma' | 'turnir' | 'sestanek' | 'drugo';
      invoice_status: 'odprt' | 'placan' | 'preklican';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    keyof (DefaultSchema['Tables'] & DefaultSchema['Views']) | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      attendance_status: ['prisoten', 'zamuda', 'opravicen', 'odsoten'],
      club_role: ['admin', 'trener', 'stars'],
      event_type: ['trening', 'tekma', 'turnir', 'sestanek', 'drugo'],
      invoice_status: ['odprt', 'placan', 'preklican'],
    },
  },
} as const;
