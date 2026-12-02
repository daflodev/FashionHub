"use client"

import { FormEvent, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function AdminLoginPage() {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [credentials, setCredentials] = useState({ email: "", password: "" })

  const authenticate = async (email: string, password: string) => {
    setError("")
    setIsSubmitting(true)

    try {
      const response = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      })
      const body = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(body?.message || "No se pudo iniciar sesión")
      }
      router.push("/admin")
      router.refresh()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "No se pudo iniciar sesión")
    } finally {
      setIsSubmitting(false)
    }
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void authenticate(credentials.email, credentials.password)
  }

  const loginWithDemo = () => {
    const demoCredentials = {
      email: "admin@fashionhub.com",
      password: "Admin123456!",
    }
    setCredentials(demoCredentials)
    void authenticate(demoCredentials.email, demoCredentials.password)
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle>Acceso administrativo</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Correo</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={credentials.email}
              onChange={(event) => setCredentials((current) => ({ ...current, email: event.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Contraseña</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={credentials.password}
              onChange={(event) => setCredentials((current) => ({ ...current, password: event.target.value }))}
            />
          </div>
          {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
          <Button type="submit" disabled={isSubmitting} className="w-full">
            {isSubmitting ? "Ingresando..." : "Iniciar sesión"}
          </Button>
        </form>
        <div className="mt-5 rounded-lg border border-[#eee7dd] bg-[#faf8f4] p-4">
          <p className="text-sm font-medium text-[#40372d]">Acceso de Evaluación / Portafolio</p>
          <p className="mt-1 text-xs leading-5 text-slate-500">
            Cuenta demo pública para explorar el panel administrativo.
          </p>
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={loginWithDemo}
            className="mt-3 w-full border-[#d9c8b0] bg-white text-[#594c3c] hover:bg-[#f7f3ed]"
          >
            {isSubmitting ? "Ingresando..." : "Ingresar con cuenta Admin Demo"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
