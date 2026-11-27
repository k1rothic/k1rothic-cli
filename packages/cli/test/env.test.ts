import { expect, test } from "bun:test"
import { Env } from "../src/env"

test("session environment omits server credentials", () => {
  const previousPassword = process.env.K1ROTHIC_PASSWORD
  const previousLegacyPassword = process.env.K1ROTHIC_SERVER_PASSWORD
  const previousValue = process.env.K1ROTHIC_SESSION_ENV_TEST
  process.env.K1ROTHIC_PASSWORD = "password"
  process.env.K1ROTHIC_SERVER_PASSWORD = "legacy"
  process.env.K1ROTHIC_SESSION_ENV_TEST = "included"

  const environment = Env.session()

  if (previousPassword === undefined) delete process.env.K1ROTHIC_PASSWORD
  else process.env.K1ROTHIC_PASSWORD = previousPassword
  if (previousLegacyPassword === undefined) delete process.env.K1ROTHIC_SERVER_PASSWORD
  else process.env.K1ROTHIC_SERVER_PASSWORD = previousLegacyPassword
  if (previousValue === undefined) delete process.env.K1ROTHIC_SESSION_ENV_TEST
  else process.env.K1ROTHIC_SESSION_ENV_TEST = previousValue

  expect(environment.K1ROTHIC_PASSWORD).toBeUndefined()
  expect(environment.K1ROTHIC_SERVER_PASSWORD).toBeUndefined()
  expect(environment.K1ROTHIC_SESSION_ENV_TEST).toBe("included")
})
