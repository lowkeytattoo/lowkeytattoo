export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export type ServiceType = "tattoo" | "piercing" | "laser";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, "created_at">;
        Update: Partial<Omit<Profile, "id" | "created_at">>;
      };
      clients: {
        Row: Client;
        Insert: Omit<Client, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<Client, "id" | "created_at">>;
      };
      sessions: {
        Row: Session;
        Insert: Omit<Session, "id" | "created_at">;
        Update: Partial<Omit<Session, "id" | "created_at">>;
      };
      client_photos: {
        Row: ClientPhoto;
        Insert: Omit<ClientPhoto, "id" | "created_at">;
        Update: Partial<Omit<ClientPhoto, "id" | "created_at">>;
      };
      products: {
        Row: Product;
        Insert: Omit<Product, "id" | "created_at">;
        Update: Partial<Omit<Product, "id" | "created_at">>;
      };
      stock_movements: {
        Row: StockMovement;
        Insert: Omit<StockMovement, "id" | "created_at">;
        Update: Partial<Omit<StockMovement, "id" | "created_at">>;
      };
      web_bookings: {
        Row: WebBooking;
        Insert: Omit<WebBooking, "id" | "created_at"> & { id?: string };
        Update: Partial<Omit<WebBooking, "id" | "created_at">>;
      };
      blog_posts: {
        Row: BlogPost;
        Insert: Omit<BlogPost, "id" | "created_at" | "updated_at">;
        Update: Partial<Omit<BlogPost, "id" | "created_at">>;
      };
      consent_forms: {
        Row: ConsentForm;
        Insert: ConsentFormInsert;
        Update: Partial<Omit<ConsentForm, "id" | "created_at">>;
      };
    };
  };
}

export interface Profile {
  id: string;
  display_name: string;
  role: "owner" | "artist";
  artist_config_id: string | null;
  avatar_url: string | null;
  available_services: ServiceType[] | null;
  calendar_id: string | null;
  created_at: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string | null;
  email: string | null;
  notes: string | null;
  allergies: string | null;
  birthday: string | null;
  address?: string | null;
  primary_artist_id: string | null;
  created_at: string;
  updated_at: string;
}

export type SessionType = "tattoo" | "piercing" | "laser" | "retoque";

export interface Session {
  id: string;
  client_id: string;
  artist_id: string | null;
  date: string;
  start_time: string | null;
  type: SessionType;
  price: number | null;
  deposit: number;
  paid: boolean;
  duration_minutes: number | null;
  body_zone: string | null;
  style: string | null;
  notes: string | null;
  created_at: string;
}

export interface ClientPhoto {
  id: string;
  client_id: string;
  session_id: string | null;
  storage_path: string;
  description: string | null;
  is_cover: boolean;
  created_at: string;
  uploaded_by: string | null;
}

export type ProductCategory =
  | "tinta"
  | "aguja"
  | "piercing_joyeria"
  | "cuidado"
  | "higiene"
  | "equipo"
  | "otro";

export interface Product {
  id: string;
  name: string;
  brand: string | null;
  category: ProductCategory | null;
  quantity: number;
  min_quantity: number;
  unit: string;
  price_per_unit: number | null;
  notes: string | null;
  created_at: string;
}

export type StockMovementType = "entrada" | "salida" | "ajuste";

export interface StockMovement {
  id: string;
  product_id: string;
  quantity_change: number;
  type: StockMovementType;
  notes: string | null;
  created_by: string | null;
  created_at: string;
}

export type WebBookingStatus = "pending" | "confirmed" | "cancelled";

export interface WebBooking {
  id: string;
  artist_config_id: string | null;
  service_type: string;
  client_name: string | null;
  client_phone: string | null;
  client_email: string | null;
  preferred_date: string | null;
  preferred_time: string | null;
  description: string | null;
  body_zone: string | null;
  is_first_time: boolean | null;
  status: WebBookingStatus;
  created_at: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  meta_description: string | null;
  excerpt: string | null;
  content: string;
  tags: string[];
  published: boolean;
  date: string;
  created_at: string;
  updated_at: string;
}

export type ConsentFormType = "tattoo" | "piercing" | "laser";

// Campos v1 (plantillas 1.0 y 1.1) + bloques opcionales de la plantilla 2.0.
// Los documentos antiguos no tienen los bloques nuevos: tratarlos como opcionales.
export interface ConsentFormData {
  clientDni: string;
  isMinor: boolean;
  tutorName?: string;
  tutorDni?: string;
  tutorRelation?: string;
  questionnaire: { q: string; a: boolean; detail?: string }[];
  additionalInfo: string;
  artistId: string;
  artistName: string;
  artistNif: string;
  formType: ConsentFormType;

  // ── Plantilla 2.0 ──
  templateVersion?: string;
  procedure?: { zone: string; description: string; sessionId: string | null; sessionDate: string | null };
  laser?: { phototype: string; sessionNumber: string; pigmentColors: string; parameters: string };
  applicator?: { artistId: string; name: string; nif: string; sanitaryCert: string | null };
  client?: { birthDate: string; ageAtSigning: number; address?: string };
  /** Plantilla 2.2 · Productos utilizados (anexo VI D. 154/2004): tintas y lotes, o joya y material. */
  products?: string;
  minor?: {
    tutorName: string;
    tutorRelation: string;
    tutorDni: string;
    tutorAge?: number;     // plantilla 2.2 (anexo VII)
    tutorAddress?: string; // plantilla 2.2 (anexo VII)
    verified: boolean;
    verifiedBy: string;          // nombre de quien comprobó el documento
    documentPhotoPath: string | null; // solo plantillas 2.0–2.1 (desde la 2.2 ya no se recoge)
  } | null;
  consents?: {
    procedure: boolean;
    careInstructions: boolean;
    healthData: boolean;
    image: ConsentImagePermissions;
  };
  signatures?: { client: boolean; tutor: boolean; applicator: boolean };
}

export interface ConsentImagePermissions {
  internal: boolean;        // foto interna de seguimiento
  studioWeb: boolean;       // web de Lowkey
  studioSocial: boolean;    // redes de Lowkey
  artistPortfolio: boolean; // portfolio del artista aplicador
  artistSocial: boolean;    // redes del artista aplicador
}

export interface ConsentForm {
  id: string;
  client_id: string;
  session_id: string | null;
  type: ConsentFormType;
  version: string;
  form_data: ConsentFormData;
  signature_data: string | null;
  pdf_storage_path: string | null;
  signed_at: string | null;
  ip_address: string | null;
  user_agent: string | null;
  created_by: string | null;
  created_at: string;
  pdf_sha256: string | null;
  replaces_id: string | null;
  // Anulación (RGPD paquete 2): el PDF firmado nunca se modifica
  status: ConsentStatus;
  annul_reason: string | null;
  annul_requested_by: string | null;
  annul_requested_at: string | null;
  annul_resolved_by: string | null;
  annul_resolved_at: string | null;
}

/** Lo que el panel envía al crear un consentimiento (estado, autor y hora los fija el servidor). */
export type ConsentFormInsert = Omit<ConsentForm, "id" | "created_at" | "status" | "annul_reason" | "annul_requested_by" | "annul_requested_at" | "annul_resolved_by" | "annul_resolved_at"> & { id?: string };

export type ConsentStatus = "firmado" | "anulacion_solicitada" | "anulado";

// ─── Join types (Supabase queries con relaciones) ─────────────────────────────

export type SessionWithRelations = Session & {
  client: { id: string; name: string } | null;
  artist: { id: string; display_name: string } | null;
};

export type ClientWithArtist = Client & {
  primary_artist: { id: string; display_name: string } | null;
};
