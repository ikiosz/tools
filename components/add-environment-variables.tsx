"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface AddEnvironmentVariablesProps {
  apiKey: string
  setApiKey: (apiKey: string) => void
}

export function AddEnvironmentVariables({ apiKey, setApiKey }: AddEnvironmentVariablesProps) {
  const [tempApiKey, setTempApiKey] = useState(apiKey)

  const handleSaveApiKey = () => {
    setApiKey(tempApiKey)
    localStorage.setItem("divine_pride_api_key", tempApiKey)
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="api-key">Chave da API do Divine Pride</Label>
        <Input
          type="text"
          id="api-key"
          placeholder="Insira sua chave da API"
          value={tempApiKey}
          onChange={(e) => setTempApiKey(e.target.value)}
        />
      </div>
      <Button onClick={handleSaveApiKey}>Salvar Chave da API</Button>
    </div>
  )
}
