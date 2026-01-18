import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface PatientRegistrationRequest {
  email: string;
  cpf: string;
  name: string;
  phone?: string;
  patient_id: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const { email, cpf, name, phone, patient_id }: PatientRegistrationRequest = await req.json();

    if (!email || !cpf || !name || !patient_id) {
      return new Response(
        JSON.stringify({ error: "Email, CPF, nome e ID do paciente são obrigatórios" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Remove non-numeric characters from CPF to use as password
    const password = cpf.replace(/\D/g, "");

    if (password.length < 6) {
      return new Response(
        JSON.stringify({ error: "CPF inválido - deve conter pelo menos 6 dígitos" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check if user already exists
    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
    const existingUser = existingUsers?.users?.find(u => u.email === email);

    if (existingUser) {
      // User already exists - just update patient_users if needed
      const { data: existingPatientUser } = await supabaseAdmin
        .from("patient_users")
        .select("*")
        .eq("user_id", existingUser.id)
        .maybeSingle();

      if (!existingPatientUser) {
        // Create patient_users record
        const { error: patientUserError } = await supabaseAdmin
          .from("patient_users")
          .insert({
            user_id: existingUser.id,
            patient_id: patient_id,
            name: name,
            email: email,
            phone: phone || null,
          });

        if (patientUserError) {
          console.error("Error creating patient_users record:", patientUserError);
        }
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          message: "Usuário já existia, registro de paciente vinculado",
          user_id: existingUser.id 
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Create new user with CPF as password
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true,
      user_metadata: {
        full_name: name,
      },
    });

    if (authError) {
      console.error("Error creating auth user:", authError);
      return new Response(
        JSON.stringify({ error: `Erro ao criar usuário: ${authError.message}` }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userId = authData.user.id;

    // Create patient_users record
    const { error: patientUserError } = await supabaseAdmin
      .from("patient_users")
      .insert({
        user_id: userId,
        patient_id: patient_id,
        name: name,
        email: email,
        phone: phone || null,
      });

    if (patientUserError) {
      console.error("Error creating patient_users:", patientUserError);
    }

    // Create user_roles record with 'patient' role
    const { error: roleError } = await supabaseAdmin
      .from("user_roles")
      .insert({
        user_id: userId,
        role: "patient",
      });

    if (roleError) {
      console.error("Error creating user role:", roleError);
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Usuário paciente criado com sucesso",
        user_id: userId 
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error in register-patient-user:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
