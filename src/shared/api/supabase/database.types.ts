export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

interface DocumentTable {
  Row: { data: Json; deleted: boolean; id: string; updated_at: string; user_id: string }
  Insert: { data: Json; deleted?: boolean; id: string; updated_at?: string; user_id?: string }
  Update: { data?: Json; deleted?: boolean; id?: string; updated_at?: string; user_id?: string }
  Relationships: []
}

export interface Database {
  __InternalSupabase: {
    PostgrestVersion: '14.18'
  }
  public: {
    Tables: {
      account_deletions: {
        Row: { purge_after: string; requested_at: string; user_id: string }
        Insert: { purge_after: string; requested_at?: string; user_id: string }
        Update: { purge_after?: string; requested_at?: string; user_id?: string }
        Relationships: []
      }
      content_items: {
        Row: {
          audience: string
          body: Json
          id: string
          kind: string
          meta: Json
          size: number | null
          status: string
          updated_at: string
          version: string
        }
        Insert: {
          audience?: string
          body: Json
          id: string
          kind: string
          meta?: Json
          status?: string
          updated_at?: string
          version: string
        }
        Update: {
          audience?: string
          body?: Json
          id?: string
          kind?: string
          meta?: Json
          status?: string
          updated_at?: string
          version?: string
        }
        Relationships: []
      }
      content_catalogs: {
        Row: {
          entries: Json
          id: string
          kind: string
          lang: string
          source_rev: number
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          entries?: Json
          id: string
          kind: string
          lang: string
          source_rev: number
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          entries?: Json
          id?: string
          kind?: string
          lang?: string
          source_rev?: number
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'content_catalogs_kind_id_fkey'
            columns: ['kind', 'id']
            isOneToOne: false
            referencedRelation: 'content_sources'
            referencedColumns: ['kind', 'id']
          },
        ]
      }
      content_drafts: {
        Row: {
          body: Json
          id: string
          kind: string
          meta: Json
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          body: Json
          id: string
          kind: string
          meta?: Json
          updated_at?: string
          updated_by?: string | null
        }
        Update: { body?: Json; meta?: Json; updated_at?: string; updated_by?: string | null }
        Relationships: [
          {
            foreignKeyName: 'content_drafts_kind_id_fkey'
            columns: ['kind', 'id']
            isOneToOne: true
            referencedRelation: 'content_items'
            referencedColumns: ['kind', 'id']
          },
        ]
      }
      content_memory: {
        Row: { lang: string; src: string; src_hash: string; tgt: string; updated_at: string }
        Insert: { lang: string; src: string; src_hash: string; tgt: string; updated_at?: string }
        Update: {
          lang?: string
          src?: string
          src_hash?: string
          tgt?: string
          updated_at?: string
        }
        Relationships: []
      }
      content_sources: {
        Row: {
          id: string
          kind: string
          rev: number
          source_md: string
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          id: string
          kind: string
          rev?: number
          source_md: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          id?: string
          kind?: string
          rev?: number
          source_md?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'content_sources_kind_id_fkey'
            columns: ['kind', 'id']
            isOneToOne: true
            referencedRelation: 'content_items'
            referencedColumns: ['kind', 'id']
          },
        ]
      }
      content_versions: {
        Row: {
          body: Json
          id: string
          kind: string
          meta: Json
          published_at: string
          version: string
        }
        Insert: {
          body: Json
          id: string
          kind: string
          meta: Json
          published_at?: string
          version: string
        }
        Update: {
          body?: Json
          id?: string
          kind?: string
          meta?: Json
          published_at?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: 'content_versions_kind_id_fkey'
            columns: ['kind', 'id']
            isOneToOne: false
            referencedRelation: 'content_items'
            referencedColumns: ['kind', 'id']
          },
        ]
      }
      public_items: {
        Row: {
          author_id: string
          author_name: string
          body: Json
          category: string | null
          hidden: boolean
          id: string
          kind: string
          meta: Json
          opening_hand: string | null
          published_at: string
          saves: number
          size: number | null
          source_id: string
          title: string
          updated_at: string
          version: string
        }
        Insert: {
          author_id?: string
          author_name: string
          body: Json
          category?: string | null
          hidden?: boolean
          id?: string
          kind?: string
          meta?: Json
          published_at?: string
          saves?: number
          source_id: string
          title: string
          updated_at?: string
          version: string
        }
        Update: {
          author_name?: string
          body?: Json
          category?: string | null
          meta?: Json
          title?: string
          version?: string
        }
        Relationships: []
      }
      public_reports: {
        Row: {
          item_id: string
          note: string
          reason: string
          reported_at: string
          reporter_id: string
        }
        Insert: {
          item_id: string
          note?: string
          reason: string
          reported_at?: string
          reporter_id?: string
        }
        Update: { note?: string; reason?: string }
        Relationships: [
          {
            foreignKeyName: 'public_reports_item_id_fkey'
            columns: ['item_id']
            isOneToOne: false
            referencedRelation: 'public_items'
            referencedColumns: ['id']
          },
        ]
      }
      public_saves: {
        Row: { item_id: string; saved_at: string; user_id: string }
        Insert: { item_id: string; saved_at?: string; user_id: string }
        Update: { saved_at?: string }
        Relationships: [
          {
            foreignKeyName: 'public_saves_item_id_fkey'
            columns: ['item_id']
            isOneToOne: false
            referencedRelation: 'public_items'
            referencedColumns: ['id']
          },
        ]
      }
      public_ratings: {
        Row: { item_id: string; rated_at: string; stars: number; user_id: string }
        Insert: { item_id: string; rated_at?: string; stars: number; user_id?: string }
        Update: { rated_at?: string; stars?: number }
        Relationships: [
          {
            foreignKeyName: 'public_ratings_item_id_fkey'
            columns: ['item_id']
            isOneToOne: false
            referencedRelation: 'public_items'
            referencedColumns: ['id']
          },
        ]
      }
      publish_blocks: {
        Row: { blocked_at: string; user_id: string }
        Insert: { blocked_at?: string; user_id: string }
        Update: { blocked_at?: string }
        Relationships: []
      }
      admin_log: {
        Row: {
          action: string
          admin_id: string | null
          at: string
          detail: Json
          id: number
          target: string
        }
        Insert: {
          action: string
          admin_id?: string | null
          at?: string
          detail?: Json
          target?: string
        }
        Update: { action?: string; detail?: Json; target?: string }
        Relationships: []
      }
      error_reports: {
        Row: {
          agent: string
          at: string
          build: string
          id: string
          message: string
          path: string
          stack: string
          user_id: string | null
        }
        Insert: {
          agent?: string
          at?: string
          build?: string
          id?: string
          message: string
          path?: string
          stack?: string
          user_id?: string | null
        }
        Update: never
        Relationships: []
      }
      feature_switches: {
        Row: { groups: string[]; key: string; label: string; state: string; updated_at: string }
        Insert: {
          groups?: string[]
          key: string
          label: string
          state?: string
          updated_at?: string
        }
        Update: {
          groups?: string[]
          key?: string
          label?: string
          state?: string
          updated_at?: string
        }
        Relationships: []
      }
      group_members: {
        Row: { added_at: string; group_id: string; user_id: string }
        Insert: { added_at?: string; group_id: string; user_id: string }
        Update: { added_at?: string }
        Relationships: [
          {
            foreignKeyName: 'group_members_group_id_fkey'
            columns: ['group_id']
            isOneToOne: false
            referencedRelation: 'groups'
            referencedColumns: ['id']
          },
        ]
      }
      groups: {
        Row: { created_at: string; id: string; name: string }
        Insert: { created_at?: string; id?: string; name: string }
        Update: { name?: string }
        Relationships: []
      }
      learner_profiles: {
        Row: {
          avatar: string | null
          bio: string
          created_at: string
          handle: string | null
          id: string
          name: string
          public: boolean
          updated_at: string
        }
        Insert: {
          avatar?: string | null
          bio?: string
          created_at?: string
          handle?: string | null
          id?: string
          name?: string
          public?: boolean
          updated_at?: string
        }
        Update: {
          avatar?: string | null
          bio?: string
          created_at?: string
          handle?: string | null
          id?: string
          name?: string
          public?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      learner_groups: {
        Row: {
          created_at: string
          id: string
          invite_code: string
          invite_open: boolean
          name: string
          owner: string
          paint: string
          picture: string
        }
        Insert: {
          created_at?: string
          id?: string
          invite_code?: string
          invite_open?: boolean
          name: string
          owner?: string
          paint?: string
          picture?: string
        }
        Update: { invite_open?: boolean; name?: string; paint?: string; picture?: string }
        Relationships: []
      }
      learner_group_members: {
        Row: { group_id: string; joined_at: string; name: string; role: string; user_id: string }
        Insert: {
          group_id: string
          joined_at?: string
          name?: string
          role?: string
          user_id: string
        }
        Update: { name?: string }
        Relationships: [
          {
            foreignKeyName: 'learner_group_members_group_id_fkey'
            columns: ['group_id']
            isOneToOne: false
            referencedRelation: 'learner_groups'
            referencedColumns: ['id']
          },
        ]
      }
      shared_playlists: {
        Row: {
          can_edit: boolean
          playlist_key: string
          group_id: string
          id: string
          name: string
          owner: string
          paint: string
          picture: string
          songs: Json
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          can_edit?: boolean
          playlist_key: string
          group_id: string
          id?: string
          name: string
          owner?: string
          paint: string
          picture: string
          songs?: Json
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          can_edit?: boolean
          name?: string
          paint?: string
          picture?: string
          songs?: Json
        }
        Relationships: [
          {
            foreignKeyName: 'shared_playlists_group_id_fkey'
            columns: ['group_id']
            isOneToOne: false
            referencedRelation: 'learner_groups'
            referencedColumns: ['id']
          },
        ]
      }
      shared_chord_sheets: {
        Row: {
          body: string
          can_edit: boolean
          id: string
          name: string
          owner: string
          revision: number
          sheet_key: string
          style: string
          tempo: number
          updated_at: string
        }
        Insert: {
          body: string
          can_edit?: boolean
          id?: string
          name: string
          owner?: string
          revision?: number
          sheet_key: string
          style: string
          tempo: number
          updated_at?: string
        }
        Update: {
          body?: string
          can_edit?: boolean
          name?: string
          style?: string
          tempo?: number
        }
        Relationships: []
      }
      chord_sheets: DocumentTable
      notifications: DocumentTable
      practice_library: DocumentTable
      voicings: DocumentTable
      personal_library: DocumentTable
      diagram_inversions: DocumentTable
      library: DocumentTable
      patterns: DocumentTable
      pieces: DocumentTable
      profiles: DocumentTable
      progress: DocumentTable
      settings: DocumentTable
      takes: DocumentTable
      views: DocumentTable
    }
    Views: {
      public_authors: {
        Row: { avatar: string | null; id: string | null; name: string | null }
        Relationships: []
      }
      public_item_ratings: {
        Row: { average: number | null; count: number | null; item_id: string | null }
        Relationships: [
          {
            foreignKeyName: 'public_ratings_item_id_fkey'
            columns: ['item_id']
            isOneToOne: false
            referencedRelation: 'public_items'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Functions: {
      handle_available: { Args: { wanted: string }; Returns: boolean }
      invoke_purge_account: { Args: never; Returns: undefined }
      hide_public_item: { Args: { p_hidden: boolean; p_item: string }; Returns: undefined }
      is_admin: { Args: never; Returns: boolean }
      is_content_editor: { Args: never; Returns: boolean }
      my_features: { Args: never; Returns: string[] }
      publish_content: {
        Args: {
          p_catalogs?: Json
          p_draft_at?: string
          p_from_version?: string
          p_id: string
          p_kind: string
          p_source_md?: string
          p_source_rev?: number
          p_version: string
        }
        Returns: undefined
      }
      save_content_source: {
        Args: {
          p_catalogs: Json
          p_id: string
          p_kind: string
          p_rev: number | null
          p_source_md: string
        }
        Returns: number
      }
      is_publish_blocked: { Args: never; Returns: boolean }
      save_public_item: { Args: { p_item: string }; Returns: number }
      rate_public_item: {
        Args: { p_item: string; p_stars: number }
        Returns: { average: number; count: number }[]
      }
      push_documents: { Args: { p_rows: Json; p_table: string }; Returns: Json }
      learner_group_invite: {
        Args: { p_code: string }
        Returns: { id: string; members: number; name: string }[]
      }
      join_learner_group: { Args: { p_code: string }; Returns: string }
      read_shared_chord_sheet: {
        Args: { p_id: string }
        Returns: {
          body: string
          can_edit: boolean
          mine: boolean
          name: string
          revision: number
          style: string
          tempo: number
        }[]
      }
      write_shared_chord_sheet: {
        Args: { p_body: string; p_id: string; p_style: string; p_tempo: number }
        Returns: number
      }
    }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}

export type DocumentTableName = {
  [
    Name in keyof Database['public']['Tables']
  ]: Database['public']['Tables'][Name] extends DocumentTable ? Name : never
}[keyof Database['public']['Tables']]
