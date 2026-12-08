import { redirect } from "next/navigation";

// O portfólio agora faz parte do "Meu Level".
export default function Portfolio() {
  redirect("/perfil");
}
