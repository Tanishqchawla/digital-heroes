
import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function requireAdmin() {
  try {
    const supabase = await createSupabaseServerClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        authorized: false,
        response: NextResponse.json(
          {
            success: false,
            message: "Unauthorized. Please login first.",
          },
          { status: 401 }
        ),
      };
    }

    const { data: isAdmin, error: adminError } =
      await supabase.rpc("is_admin");

    if (adminError || !isAdmin) {
      return {
        authorized: false,
        response: NextResponse.json(
          {
            success: false,
            message: "Access denied. Admin permission required.",
          },
          { status: 403 }
        ),
      };
    }

    return {
      authorized: true,
      user,
      supabase,
    };
  } catch (error) {
    console.error("Admin authentication error:", error);

    return {
      authorized: false,
      response: NextResponse.json(
        {
          success: false,
          message: "Authentication service unavailable.",
        },
        { status: 500 }
      ),
    };
  }
}
