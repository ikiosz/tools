"use client"

import { YamlDbTranslator } from "@/components/tools/yaml-db-translator"

export function ItemDbTranslator() {
  return (
    <YamlDbTranslator
      kind="Item"
      expectedFile="item_db.yml"
      fields={[{ key: "Name", label: "nome exibido", defaultOn: true }]}
    />
  )
}
