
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
            "ai_usage": {
                  Row: {
                    "conversation_id": string | null,"cost_usd": number,"created_at": string,"id": number,"input_tokens": number,"model": string,"output_tokens": number,"provider": string,"replies": number,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "conversation_id"?: string | null,"cost_usd"?: number,"created_at"?: string,"id"?: never,"input_tokens"?: number,"model": string,"output_tokens"?: number,"provider": string,"replies"?: number,"user_id"?: string | null
                  }
                  Update: {
                    "conversation_id"?: string | null,"cost_usd"?: number,"created_at"?: string,"id"?: never,"input_tokens"?: number,"model"?: string,"output_tokens"?: number,"provider"?: string,"replies"?: number,"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "ai_usage_conversation_id_fkey"
      columns: ["conversation_id"]
isOneToOne: false
      referencedRelation: "conversations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "ai_usage_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"arcade_plays": {
                  Row: {
                    "finished_at": string | null,"game": string,"id": string,"score": number | null,"started_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "finished_at"?: string | null,"game": string,"id"?: string,"score"?: number | null,"started_at"?: string,"user_id": string
                  }
                  Update: {
                    "finished_at"?: string | null,"game"?: string,"id"?: string,"score"?: number | null,"started_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "arcade_plays_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"arcade_tokens": {
                  Row: {
                    "tokens": number,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "tokens"?: number,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "tokens"?: number,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "arcade_tokens_user_id_fkey"
      columns: ["user_id"]
isOneToOne: true
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"conversations": {
                  Row: {
                    "created_at": string,"id": string,"last_message_at": string,"mission": string | null,"mission_done": (boolean)[] | null,"next_review_at": number | null,"topic": string,"tutor_can_read": boolean,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"last_message_at"?: string,"mission"?: string | null,"mission_done"?: (boolean)[] | null,"next_review_at"?: number | null,"topic": string,"tutor_can_read"?: boolean,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"last_message_at"?: string,"mission"?: string | null,"mission_done"?: (boolean)[] | null,"next_review_at"?: number | null,"topic"?: string,"tutor_can_read"?: boolean,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "conversations_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"exercise_items": {
                  Row: {
                    "answered_at": string | null,"chosen_index": number | null,"context": string,"correct_index": number,"explanation": string,"hint": string,"id": number,"kind": string,"option_feedback": (string)[],"options": (string)[],"position": number,"prompt": string,"set_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answered_at"?: string | null,"chosen_index"?: number | null,"context": string,"correct_index": number,"explanation": string,"hint": string,"id"?: never,"kind": string,"option_feedback"?: (string)[],"options": (string)[],"position": number,"prompt": string,"set_id": string
                  }
                  Update: {
                    "answered_at"?: string | null,"chosen_index"?: number | null,"context"?: string,"correct_index"?: number,"explanation"?: string,"hint"?: string,"id"?: never,"kind"?: string,"option_feedback"?: (string)[],"options"?: (string)[],"position"?: number,"prompt"?: string,"set_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "exercise_items_set_id_fkey"
      columns: ["set_id"]
isOneToOne: false
      referencedRelation: "exercise_sets"
      referencedColumns: ["id"]
    }
                  ]
                },"exercise_sets": {
                  Row: {
                    "answered": number,"completed_at": string | null,"conversation_id": string | null,"correct": number,"created_at": string,"id": string,"provider": string,"scene": string | null,"source": string,"topic": string,"total": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answered"?: number,"completed_at"?: string | null,"conversation_id"?: string | null,"correct"?: number,"created_at"?: string,"id"?: string,"provider": string,"scene"?: string | null,"source": string,"topic": string,"total": number,"user_id": string
                  }
                  Update: {
                    "answered"?: number,"completed_at"?: string | null,"conversation_id"?: string | null,"correct"?: number,"created_at"?: string,"id"?: string,"provider"?: string,"scene"?: string | null,"source"?: string,"topic"?: string,"total"?: number,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "exercise_sets_conversation_id_fkey"
      columns: ["conversation_id"]
isOneToOne: false
      referencedRelation: "conversations"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "exercise_sets_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"guardian_consents": {
                  Row: {
                    "consent_text_version": string,"granted_at": string,"granted_by": string,"id": number,"purpose": string,"revoked_at": string | null,"student_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "consent_text_version": string,"granted_at"?: string,"granted_by": string,"id"?: never,"purpose"?: string,"revoked_at"?: string | null,"student_id": string
                  }
                  Update: {
                    "consent_text_version"?: string,"granted_at"?: string,"granted_by"?: string,"id"?: never,"purpose"?: string,"revoked_at"?: string | null,"student_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "guardian_consents_granted_by_fkey"
      columns: ["granted_by"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "guardian_consents_student_id_fkey"
      columns: ["student_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"level_exams": {
                  Row: {
                    "correct": number,"created_at": string,"day": string,"id": number,"level": string,"passed": boolean,"review": (string)[],"total": number,"user_id": string,"version": number
                  }
                  ComputedFields: never
                  Insert: {
                    "correct": number,"created_at"?: string,"day"?: string,"id"?: never,"level": string,"passed": boolean,"review"?: (string)[],"total": number,"user_id": string,"version": number
                  }
                  Update: {
                    "correct"?: number,"created_at"?: string,"day"?: string,"id"?: never,"level"?: string,"passed"?: boolean,"review"?: (string)[],"total"?: number,"user_id"?: string,"version"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "level_exams_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"level_tests": {
                  Row: {
                    "answered": number,"correct": number,"created_at": string,"id": number,"kind": string,"suggested_level": string,"total": number,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "answered": number,"correct": number,"created_at"?: string,"id"?: never,"kind": string,"suggested_level": string,"total": number,"user_id": string
                  }
                  Update: {
                    "answered"?: number,"correct"?: number,"created_at"?: string,"id"?: never,"kind"?: string,"suggested_level"?: string,"total"?: number,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "level_tests_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"messages": {
                  Row: {
                    "content": string,"conversation_id": string,"created_at": string,"id": number,"kind": string,"provider": string | null,"role": string
                  }
                  ComputedFields: never
                  Insert: {
                    "content": string,"conversation_id": string,"created_at"?: string,"id"?: never,"kind"?: string,"provider"?: string | null,"role": string
                  }
                  Update: {
                    "content"?: string,"conversation_id"?: string,"created_at"?: string,"id"?: never,"kind"?: string,"provider"?: string | null,"role"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "messages_conversation_id_fkey"
      columns: ["conversation_id"]
isOneToOne: false
      referencedRelation: "conversations"
      referencedColumns: ["id"]
    }
                  ]
                },"practice_days": {
                  Row: {
                    "conversation_answers": number,"conversation_correct": number,"day": string,"decoded_texts": number,"game_answers": number,"game_correct": number,"listening_answers": number,"listening_correct": number,"messages": number,"perfect_rounds": number,"points": number,"rounds": number,"scene_answers": number,"scene_correct": number,"seconds": number,"timed_until": string | null,"topic_answers": number,"topic_correct": number,"user_id": string,"writing_texts": number
                  }
                  ComputedFields: never
                  Insert: {
                    "conversation_answers"?: number,"conversation_correct"?: number,"day": string,"decoded_texts"?: number,"game_answers"?: number,"game_correct"?: number,"listening_answers"?: number,"listening_correct"?: number,"messages"?: number,"perfect_rounds"?: number,"points"?: never,"rounds"?: number,"scene_answers"?: number,"scene_correct"?: number,"seconds"?: number,"timed_until"?: string | null,"topic_answers"?: number,"topic_correct"?: number,"user_id": string,"writing_texts"?: number
                  }
                  Update: {
                    "conversation_answers"?: number,"conversation_correct"?: number,"day"?: string,"decoded_texts"?: number,"game_answers"?: number,"game_correct"?: number,"listening_answers"?: number,"listening_correct"?: number,"messages"?: number,"perfect_rounds"?: number,"points"?: never,"rounds"?: number,"scene_answers"?: number,"scene_correct"?: number,"seconds"?: number,"timed_until"?: string | null,"topic_answers"?: number,"topic_correct"?: number,"user_id"?: string,"writing_texts"?: number
                  }
                  Relationships: [
                    {
      foreignKeyName: "practice_days_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"practice_weeks": {
                  Row: {
                    "goal": number,"met_on": string,"user_id": string,"week": string
                  }
                  ComputedFields: never
                  Insert: {
                    "goal": number,"met_on": string,"user_id": string,"week": string
                  }
                  Update: {
                    "goal"?: number,"met_on"?: string,"user_id"?: string,"week"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "practice_weeks_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"profiles": {
                  Row: {
                    "active": boolean,"age_band": Database["public"]['Enums']["age_band"] | null,"arcade_enabled": boolean,"avatar": number | null,"created_at": string,"daily_minutes": number,"daily_reply_limit": number | null,"english_level": string | null,"english_level_source": string | null,"id": string,"learning_goals": (string)[],"must_change_password": boolean,"onboarded_at": string | null,"role": Database["public"]['Enums']["app_role"],"spanish_help": string,"updated_at": string,"username": string,"weekly_goal": number
                  }
                  ComputedFields: never
                  Insert: {
                    "active"?: boolean,"age_band"?: Database["public"]['Enums']["age_band"] | null,"arcade_enabled"?: boolean,"avatar"?: number | null,"created_at"?: string,"daily_minutes"?: number,"daily_reply_limit"?: number | null,"english_level"?: string | null,"english_level_source"?: string | null,"id": string,"learning_goals"?: (string)[],"must_change_password"?: boolean,"onboarded_at"?: string | null,"role"?: Database["public"]['Enums']["app_role"],"spanish_help"?: string,"updated_at"?: string,"username": string,"weekly_goal"?: number
                  }
                  Update: {
                    "active"?: boolean,"age_band"?: Database["public"]['Enums']["age_band"] | null,"arcade_enabled"?: boolean,"avatar"?: number | null,"created_at"?: string,"daily_minutes"?: number,"daily_reply_limit"?: number | null,"english_level"?: string | null,"english_level_source"?: string | null,"id"?: string,"learning_goals"?: (string)[],"must_change_password"?: boolean,"onboarded_at"?: string | null,"role"?: Database["public"]['Enums']["app_role"],"spanish_help"?: string,"updated_at"?: string,"username"?: string,"weekly_goal"?: number
                  }
                  Relationships: [
                    
                  ]
                },"review_items": {
                  Row: {
                    "created_at": string,"due_on": string,"exercise_item_id": number | null,"expression_id": string | null,"ficha": string | null,"id": string,"kind": string,"lapses": number,"reviewed_at": string | null,"step": number,"user_id": string,"word": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"due_on"?: string,"exercise_item_id"?: number | null,"expression_id"?: string | null,"ficha"?: string | null,"id"?: string,"kind": string,"lapses"?: number,"reviewed_at"?: string | null,"step"?: number,"user_id": string,"word"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"due_on"?: string,"exercise_item_id"?: number | null,"expression_id"?: string | null,"ficha"?: string | null,"id"?: string,"kind"?: string,"lapses"?: number,"reviewed_at"?: string | null,"step"?: number,"user_id"?: string,"word"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "review_items_exercise_item_id_fkey"
      columns: ["exercise_item_id"]
isOneToOne: false
      referencedRelation: "exercise_items"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "review_items_expression_id_fkey"
      columns: ["expression_id"]
isOneToOne: false
      referencedRelation: "saved_expressions"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "review_items_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"rewards": {
                  Row: {
                    "earned_on": string,"reward": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "earned_on"?: string,"reward": string,"user_id": string
                  }
                  Update: {
                    "earned_on"?: string,"reward"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "rewards_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"saved_expressions": {
                  Row: {
                    "created_at": string,"examples": NonNullable<Json>,"id": string,"kind": string,"meaning": string,"source": string,"text": string,"usage": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"examples": NonNullable<Json>,"id"?: string,"kind": string,"meaning": string,"source": string,"text": string,"usage": string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"examples"?: NonNullable<Json>,"id"?: string,"kind"?: string,"meaning"?: string,"source"?: string,"text"?: string,"usage"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "saved_expressions_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"pronunciation_attempts": {
                  Row: {
                    "accuracy": number | null,"completeness": number | null,"created_at": string,"fluency": number | null,"id": number,"phrase": string,"score": number | null,"seconds": number,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "accuracy"?: number | null,"completeness"?: number | null,"created_at"?: string,"fluency"?: number | null,"id"?: never,"phrase": string,"score"?: number | null,"seconds": number,"user_id"?: string | null
                  }
                  Update: {
                    "accuracy"?: number | null,"completeness"?: number | null,"created_at"?: string,"fluency"?: number | null,"id"?: never,"phrase"?: string,"score"?: number | null,"seconds"?: number,"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "pronunciation_attempts_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"transcription_usage": {
                  Row: {
                    "cost_usd": number,"created_at": string,"id": number,"model": string,"provider": string,"seconds": number,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "cost_usd"?: number,"created_at"?: string,"id"?: never,"model": string,"provider": string,"seconds": number,"user_id"?: string | null
                  }
                  Update: {
                    "cost_usd"?: number,"created_at"?: string,"id"?: never,"model"?: string,"provider"?: string,"seconds"?: number,"user_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "transcription_usage_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"voice_usage": {
                  Row: {
                    "characters": number,"created_at": string,"id": number,"provider": string,"user_id": string | null,"voice": string
                  }
                  ComputedFields: never
                  Insert: {
                    "characters": number,"created_at"?: string,"id"?: never,"provider": string,"user_id"?: string | null,"voice": string
                  }
                  Update: {
                    "characters"?: number,"created_at"?: string,"id"?: never,"provider"?: string,"user_id"?: string | null,"voice"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "voice_usage_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                },"writings": {
                  Row: {
                    "body": string | null,"correction": Json | null,"created_at": string,"id": string,"task": string,"topic": string | null,"user_id": string,"words": number,"worry": boolean,"worry_seen_at": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "body"?: string | null,"correction"?: Json | null,"created_at"?: string,"id"?: string,"task": string,"topic"?: string | null,"user_id": string,"words": number,"worry"?: never,"worry_seen_at"?: string | null
                  }
                  Update: {
                    "body"?: string | null,"correction"?: Json | null,"created_at"?: string,"id"?: string,"task"?: string,"topic"?: string | null,"user_id"?: string,"words"?: number,"worry"?: never,"worry_seen_at"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "writings_user_id_fkey"
      columns: ["user_id"]
isOneToOne: false
      referencedRelation: "profiles"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "admin_create_profile":
{ Args: { "p_age_band": Database["public"]['Enums']["age_band"],"p_consent_text_version"?: string,"p_granted_by"?: string,"p_role": Database["public"]['Enums']["app_role"],"p_user_id": string,"p_username": string }; Returns: undefined
                           },
"admin_grant_consents":
{ Args: { "p_consent_text_version": string,"p_granted_by": string,"p_purposes": (string)[],"p_student_id": string }; Returns: undefined
                           },
"ai_usage_daily":
{ Args: { "p_days": number }; Returns: {
              "cost_usd": number,"day": string,"minutes": number,"replies": number,"user_id": string
            }[]
                           },
"ai_usage_summary":
{ Args: { "p_user_id": string }; Returns: {
              "cost_this_month": number,"replies_today": number
            }[]
                           },
"check_weekly_goal":
{ Args: { "p_day": string,"p_user_id": string }; Returns: undefined
                           },
"finish_arcade_play":
{ Args: { "p_play_id": string,"p_score": number,"p_user_id": string }; Returns: boolean
                           },
"is_repeated_scene":
{ Args: { "p_position": number,"p_set_id": string }; Returns: boolean
                           },
"record_decoded":
{ Args: { "p_user_id": string }; Returns: undefined
                           },
"record_game":
{ Args: { "p_correct": number,"p_game": string,"p_topic": string,"p_total": number,"p_user_id": string }; Returns: undefined
                           },
"record_listening":
{ Args: { "p_correct": number,"p_listening": string,"p_topic": string,"p_total": number,"p_user_id": string }; Returns: undefined
                           },
"record_practice_time":
{ Args: { "p_seconds": number,"p_user_id": string }; Returns: undefined
                           },
"record_writing":
{ Args: { "p_body"?: string,"p_correction"?: Json,"p_task": string,"p_topic"?: string,"p_user_id": string,"p_words": number }; Returns: string
                           },
"set_weekly_goal":
{ Args: { "p_goal": number,"p_user_id": string }; Returns: undefined
                           },
"start_arcade_play":
{ Args: { "p_game": string,"p_user_id": string }; Returns: string
                           },
"sync_failed_reviews":
{ Args: { "p_user_id": string }; Returns: undefined
                           },
"pronunciation_seconds":
{ Args: { "p_user_id": string }; Returns: {
              "this_month": number,"today": number
            }[]
                           },
"transcription_seconds_today":
{ Args: { "p_user_id": string }; Returns: number
                           },
"transcription_usage_daily":
{ Args: { "p_days": number }; Returns: {
              "cost_usd": number,"day": string,"seconds": number,"user_id": string
            }[]
                           },
"transcription_usage_month":
{ Args: Record<PropertyKey, never>; Returns: {
              "cost_usd": number,"seconds": number
            }[]
                           },
"voice_usage_summary":
{ Args: { "p_user_id": string }; Returns: {
              "characters_this_month": number,"characters_today": number
            }[]
                           }
          }
          Enums: {
            "age_band": "6_9"|"10_13"|"14_17"|"18_mas","app_role": "admin"|"alumno"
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
            "age_band": ["6_9", "10_13", "14_17", "18_mas"],"app_role": ["admin", "alumno"]
          }
        }
} as const
