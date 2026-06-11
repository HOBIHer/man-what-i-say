export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          display_name: string;
          gender: Database["public"]["Enums"]["app_gender"];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          display_name: string;
          gender: Database["public"]["Enums"]["app_gender"];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          display_name?: string;
          gender?: Database["public"]["Enums"]["app_gender"];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      score_requests: {
        Row: {
          id: string;
          giver_id: string;
          receiver_id: string;
          points: number;
          relationship_type: Database["public"]["Enums"]["relationship_type"];
          status: Database["public"]["Enums"]["score_request_status"];
          created_at: string;
          responded_at: string | null;
          revoked_at: string | null;
        };
        Insert: {
          id?: string;
          giver_id: string;
          receiver_id: string;
          points: number;
          relationship_type: Database["public"]["Enums"]["relationship_type"];
          status?: Database["public"]["Enums"]["score_request_status"];
          created_at?: string;
          responded_at?: string | null;
          revoked_at?: string | null;
        };
        Update: {
          id?: string;
          giver_id?: string;
          receiver_id?: string;
          points?: number;
          relationship_type?: Database["public"]["Enums"]["relationship_type"];
          status?: Database["public"]["Enums"]["score_request_status"];
          created_at?: string;
          responded_at?: string | null;
          revoked_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "score_requests_giver_id_fkey";
            columns: ["giver_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "score_requests_receiver_id_fkey";
            columns: ["receiver_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          }
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      create_score_request: {
        Args: {
          p_receiver_id: string;
          p_points: number;
          p_relationship_type: Database["public"]["Enums"]["relationship_type"];
        };
        Returns: Database["public"]["Tables"]["score_requests"]["Row"];
      };
      get_male_summary: {
        Args: {
          p_male_id: string;
        };
        Returns: {
          male_id: string;
          display_name: string;
          total_score: number;
          supporter_count: number;
          average_points: number;
          revoked_count: number;
        }[];
      };
      get_my_wallet: {
        Args: Record<PropertyKey, never>;
        Returns: {
          total_points: number;
          used_points: number;
          available_points: number;
        }[];
      };
      respond_score_request: {
        Args: {
          p_request_id: string;
          p_accept: boolean;
        };
        Returns: Database["public"]["Tables"]["score_requests"]["Row"];
      };
      revoke_score_request: {
        Args: {
          p_request_id: string;
        };
        Returns: Database["public"]["Tables"]["score_requests"]["Row"];
      };
    };
    Enums: {
      app_gender: "female" | "male";
      relationship_type:
        | "ambiguous"
        | "dating"
        | "long_term"
        | "cohabitation"
        | "marriage"
        | "other";
      score_request_status: "pending" | "accepted" | "declined" | "revoked";
    };
    CompositeTypes: Record<string, never>;
  };
};
