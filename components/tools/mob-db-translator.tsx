"use client"

import { YamlDbTranslator } from "@/components/tools/yaml-db-translator"

export function MobDbTranslator() {
  return (
    <YamlDbTranslator
      kind="Monster"
      expectedFile="mob_db.yml"
      fields={[
        { key: "Name", label: "nome exibido", defaultOn: true },
        { key: "JapaneseName", label: "nome alternativo", defaultOn: false },
      ]}
    />
  )
}
