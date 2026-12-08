
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "actions": {
                  Row: {
                    "description": string | null,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "description"?: string | null,"name": string
                  }
                  Update: {
                    "description"?: string | null,"name"?: string
                  }
                  Relationships: [
                    
                  ]
                },"branches": {
                  Row: {
                    "active": boolean,"address": string | null,"code": string,"created_at": string,"id": string,"name": string,"timezone": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"address"?: string | null,"code": string,"created_at"?: string,"id"?: string,"name": string,"timezone"?: string,"updated_at"?: string
                  }
                  Update: {
                    "active"?: boolean,"address"?: string | null,"code"?: string,"created_at"?: string,"id"?: string,"name"?: string,"timezone"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"client_addresses": {
                  Row: {
                    "active": boolean,"city": string | null,"client_id": string,"created_at": string,"exterior_number": string | null,"id": string,"interior_number": string | null,"label": string,"maps_url": string | null,"neighborhood": string | null,"postal_code": string | null,"reference": string | null,"state": string | null,"street": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"city"?: string | null,"client_id": string,"created_at"?: string,"exterior_number"?: string | null,"id"?: string,"interior_number"?: string | null,"label"?: string,"maps_url"?: string | null,"neighborhood"?: string | null,"postal_code"?: string | null,"reference"?: string | null,"state"?: string | null,"street": string,"updated_at"?: string
                  }
                  Update: {
                    "active"?: boolean,"city"?: string | null,"client_id"?: string,"created_at"?: string,"exterior_number"?: string | null,"id"?: string,"interior_number"?: string | null,"label"?: string,"maps_url"?: string | null,"neighborhood"?: string | null,"postal_code"?: string | null,"reference"?: string | null,"state"?: string | null,"street"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_addresses_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    }
                  ]
                },"client_comment_categories": {
                  Row: {
                    "active": boolean,"code": string,"name": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"code": string,"name": string,"sort_order"?: number
                  }
                  Update: {
                    "active"?: boolean,"code"?: string,"name"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    
                  ]
                },"client_comments": {
                  Row: {
                    "body": string,"category": string,"client_id": string,"created_at": string,"created_by": string | null,"id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "body": string,"category": string,"client_id": string,"created_at"?: string,"created_by"?: string | null,"id"?: string
                  }
                  Update: {
                    "body"?: string,"category"?: string,"client_id"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_comments_category_fkey"
      columns: ["category"]
isOneToOne: false
      referencedRelation: "client_comment_categories"
      referencedColumns: ["code"]
    },{
      foreignKeyName: "client_comments_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    }
                  ]
                },"client_contact_relationships": {
                  Row: {
                    "active": boolean,"code": string,"name": string,"sort_order": number
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"code": string,"name": string,"sort_order"?: number
                  }
                  Update: {
                    "active"?: boolean,"code"?: string,"name"?: string,"sort_order"?: number
                  }
                  Relationships: [
                    
                  ]
                },"client_contacts": {
                  Row: {
                    "active": boolean,"client_id": string,"created_at": string,"email": string | null,"id": string,"is_primary": boolean,"name": string,"phone": string | null,"relationship": string | null,"roles": (string)[],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"client_id": string,"created_at"?: string,"email"?: string | null,"id"?: string,"is_primary"?: boolean,"name": string,"phone"?: string | null,"relationship"?: string | null,"roles"?: (string)[],"updated_at"?: string
                  }
                  Update: {
                    "active"?: boolean,"client_id"?: string,"created_at"?: string,"email"?: string | null,"id"?: string,"is_primary"?: boolean,"name"?: string,"phone"?: string | null,"relationship"?: string | null,"roles"?: (string)[],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "client_contacts_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "client_contacts_relationship_fkey"
      columns: ["relationship"]
isOneToOne: false
      referencedRelation: "client_contact_relationships"
      referencedColumns: ["code"]
    }
                  ]
                },"clients": {
                  Row: {
                    "active": boolean,"created_at": string,"created_by": string | null,"id": string,"kind": string,"name": string,"responsible_id": string | null,"search_text": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"created_at"?: string,"created_by"?: string | null,"id"?: string,"kind": string,"name": string,"responsible_id"?: string | null,"search_text"?: string,"updated_at"?: string
                  }
                  Update: {
                    "active"?: boolean,"created_at"?: string,"created_by"?: string | null,"id"?: string,"kind"?: string,"name"?: string,"responsible_id"?: string | null,"search_text"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"modules": {
                  Row: {
                    "description": string | null,"name": string,"page": string | null,"requires_aal2": boolean
                  }
                  ComputedFields: never
                  Insert: {
                    "description"?: string | null,"name": string,"page"?: string | null,"requires_aal2"?: boolean
                  }
                  Update: {
                    "description"?: string | null,"name"?: string,"page"?: string | null,"requires_aal2"?: boolean
                  }
                  Relationships: [
                    
                  ]
                },"profiles": {
                  Row: {
                    "created_at": string,"first_name": string,"last_name": string,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"first_name": string,"last_name": string,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"first_name"?: string,"last_name"?: string,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"project_status_history": {
                  Row: {
                    "changed_at": string,"changed_by": string | null,"from_code": string | null,"id": string,"project_id": string,"reason": string | null,"to_code": string
                  }
                  ComputedFields: never
                  Insert: {
                    "changed_at"?: string,"changed_by"?: string | null,"from_code"?: string | null,"id"?: string,"project_id": string,"reason"?: string | null,"to_code": string
                  }
                  Update: {
                    "changed_at"?: string,"changed_by"?: string | null,"from_code"?: string | null,"id"?: string,"project_id"?: string,"reason"?: string | null,"to_code"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "project_status_history_from_code_fkey"
      columns: ["from_code"]
isOneToOne: false
      referencedRelation: "project_statuses"
      referencedColumns: ["code"]
    },{
      foreignKeyName: "project_status_history_project_id_fkey"
      columns: ["project_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "project_status_history_to_code_fkey"
      columns: ["to_code"]
isOneToOne: false
      referencedRelation: "project_statuses"
      referencedColumns: ["code"]
    }
                  ]
                },"project_statuses": {
                  Row: {
                    "active": boolean,"code": string,"name": string,"sort_order": number,"stage": string,"stale_after_days": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"code": string,"name": string,"sort_order"?: number,"stage": string,"stale_after_days"?: number | null
                  }
                  Update: {
                    "active"?: boolean,"code"?: string,"name"?: string,"sort_order"?: number,"stage"?: string,"stale_after_days"?: number | null
                  }
                  Relationships: [
                    
                  ]
                },"project_visits": {
                  Row: {
                    "address_id": string | null,"client_id": string,"contact_id": string | null,"created_at": string,"created_by": string | null,"ends_at": string,"id": string,"notes": string | null,"project_id": string,"responsible_id": string | null,"starts_at": string,"status": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address_id"?: string | null,"client_id": string,"contact_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"ends_at": string,"id"?: string,"notes"?: string | null,"project_id": string,"responsible_id"?: string | null,"starts_at": string,"status"?: string
                  }
                  Update: {
                    "address_id"?: string | null,"client_id"?: string,"contact_id"?: string | null,"created_at"?: string,"created_by"?: string | null,"ends_at"?: string,"id"?: string,"notes"?: string | null,"project_id"?: string,"responsible_id"?: string | null,"starts_at"?: string,"status"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "project_visits_client_id_address_id_fkey"
      columns: ["client_id","address_id"]
isOneToOne: false
      referencedRelation: "client_addresses"
      referencedColumns: ["client_id","id"]
    },{
      foreignKeyName: "project_visits_client_id_contact_id_fkey"
      columns: ["client_id","contact_id"]
isOneToOne: false
      referencedRelation: "client_contacts"
      referencedColumns: ["client_id","id"]
    },{
      foreignKeyName: "project_visits_project_id_client_id_fkey"
      columns: ["project_id","client_id"]
isOneToOne: false
      referencedRelation: "projects"
      referencedColumns: ["id","client_id"]
    }
                  ]
                },"projects": {
                  Row: {
                    "active": boolean,"address_id": string | null,"branch_id": string,"client_id": string,"created_at": string,"created_by": string | null,"description": string | null,"id": string,"name": string,"responsible_id": string | null,"status_changed_at": string,"status_code": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"address_id"?: string | null,"branch_id": string,"client_id": string,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"id"?: string,"name": string,"responsible_id"?: string | null,"status_changed_at"?: string,"status_code": string,"updated_at"?: string
                  }
                  Update: {
                    "active"?: boolean,"address_id"?: string | null,"branch_id"?: string,"client_id"?: string,"created_at"?: string,"created_by"?: string | null,"description"?: string | null,"id"?: string,"name"?: string,"responsible_id"?: string | null,"status_changed_at"?: string,"status_code"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "projects_branch_id_fkey"
      columns: ["branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "projects_client_id_address_id_fkey"
      columns: ["client_id","address_id"]
isOneToOne: false
      referencedRelation: "client_addresses"
      referencedColumns: ["client_id","id"]
    },{
      foreignKeyName: "projects_client_id_fkey"
      columns: ["client_id"]
isOneToOne: false
      referencedRelation: "clients"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "projects_status_code_fkey"
      columns: ["status_code"]
isOneToOne: false
      referencedRelation: "project_statuses"
      referencedColumns: ["code"]
    }
                  ]
                },"role_permissions": {
                  Row: {
                    "action": string,"module": string,"role": string
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"module": string,"role": string
                  }
                  Update: {
                    "action"?: string,"module"?: string,"role"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "role_permissions_action_fkey"
      columns: ["action"]
isOneToOne: false
      referencedRelation: "actions"
      referencedColumns: ["name"]
    },{
      foreignKeyName: "role_permissions_module_fkey"
      columns: ["module"]
isOneToOne: false
      referencedRelation: "modules"
      referencedColumns: ["name"]
    },{
      foreignKeyName: "role_permissions_role_fkey"
      columns: ["role"]
isOneToOne: false
      referencedRelation: "roles"
      referencedColumns: ["name"]
    }
                  ]
                },"roles": {
                  Row: {
                    "description": string | null,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "description"?: string | null,"name": string
                  }
                  Update: {
                    "description"?: string | null,"name"?: string
                  }
                  Relationships: [
                    
                  ]
                },"user_branches": {
                  Row: {
                    "branch_id": string,"created_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "branch_id": string,"created_at"?: string,"user_id": string
                  }
                  Update: {
                    "branch_id"?: string,"created_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "user_branches_branch_id_fkey"
      columns: ["branch_id"]
isOneToOne: false
      referencedRelation: "branches"
      referencedColumns: ["id"]
    }
                  ]
                },"user_permissions": {
                  Row: {
                    "action": string,"module": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "action": string,"module": string,"user_id": string
                  }
                  Update: {
                    "action"?: string,"module"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "user_permissions_action_fkey"
      columns: ["action"]
isOneToOne: false
      referencedRelation: "actions"
      referencedColumns: ["name"]
    },{
      foreignKeyName: "user_permissions_module_fkey"
      columns: ["module"]
isOneToOne: false
      referencedRelation: "modules"
      referencedColumns: ["name"]
    }
                  ]
                },"user_roles": {
                  Row: {
                    "role": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "role": string,"user_id": string
                  }
                  Update: {
                    "role"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "user_roles_role_fkey"
      columns: ["role"]
isOneToOne: false
      referencedRelation: "roles"
      referencedColumns: ["name"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "_client_search_text":
{ Args: { "p_client": string,"p_name": string }; Returns: string
                           },
"_is_account_active":
{ Args: { "p_user_id": string }; Returns: boolean
                           },
"_must_change_password":
{ Args: { "p_user_id": string }; Returns: boolean
                           },
"_revoke_user_sessions":
{ Args: { "p_except_session"?: string,"p_user_id": string }; Returns: number
                           },
"_roles_of_user":
{ Args: { "p_user_id": string }; Returns: (string)[]
                           },
"_search_key":
{ Args: { "p_text": string }; Returns: string
                           },
"_user_has_permission":
{ Args: { "p_action": string,"p_module": string,"p_user_id": string }; Returns: boolean
                           },
"add_client_address":
{ Args: { "p_city"?: string,"p_client": string,"p_exterior_number"?: string,"p_interior_number"?: string,"p_label"?: string,"p_maps_url"?: string,"p_neighborhood"?: string,"p_postal_code"?: string,"p_reference"?: string,"p_state"?: string,"p_street": string }; Returns: string
                           },
"add_client_comment":
{ Args: { "p_body": string,"p_category": string,"p_client": string }; Returns: string
                           },
"add_client_contact":
{ Args: { "p_client": string,"p_email"?: string,"p_name": string,"p_phone"?: string,"p_primary"?: boolean,"p_relationship"?: string,"p_roles"?: (string)[] }; Returns: string
                           },
"check_permission":
{ Args: { "p_action": string,"p_module": string }; Returns: boolean
                           },
"create_client":
{ Args: { "p_kind": string,"p_name": string,"p_responsible"?: string }; Returns: string
                           },
"create_prospect":
{ Args: { "p_payload": Json }; Returns: string
                           },
"create_user_profile":
{ Args: { "p_first_name": string,"p_last_name": string,"p_roles": (string)[],"p_user_id": string }; Returns: undefined
                           },
"has_branch_access":
{ Args: { "p_branch_id": string }; Returns: boolean
                           },
"list_roles":
{ Args: Record<PropertyKey, never>; Returns: {
              "description": string,"name": string
            }[]
                           },
"list_roles_overview":
{ Args: Record<PropertyKey, never>; Returns: {
              "description": string,"full_access": boolean,"name": string,"permissions": Json,"user_count": number
            }[]
                           },
"list_users":
{ Args: Record<PropertyKey, never>; Returns: {
              "branches": Json,"confirmed": boolean,"created_at": string,"email": string,"first_name": string,"last_name": string,"last_sign_in_at": string,"must_change_password": boolean,"roles": (string)[],"suspended": boolean,"user_id": string
            }[]
                           },
"my_permissions":
{ Args: Record<PropertyKey, never>; Returns: {
              "action": string,"module": string
            }[]
                           },
"search_clients":
{ Args: { "p_after_id"?: string,"p_after_name"?: string,"p_include_inactive"?: boolean,"p_limit"?: number,"p_search"?: string,"p_with_total"?: boolean }; Returns: {
              "active": boolean,"created_at": string,"id": string,"kind": string,"name": string,"total": number
            }[]
                           },
"search_projects":
{ Args: { "p_after_id"?: string,"p_after_key"?: string,"p_limit"?: number,"p_order"?: string,"p_search"?: string,"p_stage"?: string,"p_stale_only"?: boolean,"p_with_total"?: boolean }; Returns: {
              "address_summary": string,"branch_id": string,"branch_name": string,"client_id": string,"client_name": string,"id": string,"name": string,"next_visit_at": string,"responsible_id": string,"stage": string,"stale": boolean,"status_changed_at": string,"status_code": string,"status_name": string,"total": number
            }[]
                           },
"set_primary_client_contact":
{ Args: { "p_contact": string }; Returns: undefined
                           },
"user_directory":
{ Args: Record<PropertyKey, never>; Returns: {
              "active": boolean,"first_name": string,"last_name": string,"user_id": string
            }[]
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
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
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
