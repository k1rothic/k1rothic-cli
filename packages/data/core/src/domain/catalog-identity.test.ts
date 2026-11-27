import { describe, expect, test } from "bun:test"
import { catalogIdentity } from "./catalog-identity"

describe("stats catalog identity", () => {
  test("resolves K1rothic offerings to canonical labs", () => {
    const identity = catalogIdentity({
      models: { "meituan/longcat-2.5-preview": {} },
      providers: {
        k1rothic: { models: { "longcat-2.5-preview-free": { canonical_model_id: "meituan/longcat-2.5-preview" } } },
        "k1rothic-go": {
          models: { "longcat-2.5-preview-free": { canonical_model_id: "meituan/longcat-2.5-preview" } },
        },
      },
    })

    expect(identity.offerings.get("k1rothic/longcat-2.5-preview-free")).toBe("meituan")
    expect(identity.offerings.get("k1rothic-go/longcat-2.5-preview-free")).toBe("meituan")
    expect(identity.models.get("longcat-2.5-preview")).toBe("meituan")
  })

  test("does not guess a lab for a name shared by different canonical models", () => {
    const identity = catalogIdentity({
      models: { "lab-a/model": {}, "lab-b/model": {} },
      providers: {
        k1rothic: { models: { "model-free": { canonical_model_id: "lab-a/model" } } },
        "k1rothic-go": { models: { model: { canonical_model_id: "lab-b/model" } } },
      },
    })

    expect(identity.offerings.get("k1rothic/model-free")).toBe("lab-a")
    expect(identity.offerings.get("k1rothic-go/model")).toBe("lab-b")
    expect(identity.models.has("model")).toBe(false)
  })

  test("accepts provider IDs that are already canonical catalog IDs", () => {
    const identity = catalogIdentity({
      models: { "k1rothic/direct-model": {} },
      providers: { k1rothic: { models: { "direct-model": {} } } },
    })

    expect(identity.offerings.get("k1rothic/direct-model")).toBe("k1rothic")
    expect(identity.models.get("direct-model")).toBe("k1rothic")
  })

  test("rejects a catalog without published canonical identities", () => {
    expect(() => catalogIdentity({ models: {}, providers: { k1rothic: { models: { model: {} } } } })).toThrow(
      "Model catalog has no canonical K1rothic offerings",
    )
  })
})
