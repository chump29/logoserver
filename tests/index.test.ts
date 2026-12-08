import { afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test"

import { env } from "../env.ts"
import { getTestingPort, type ILogoServerConfig, LogoServer } from "../index.ts"

const HttpStatus = {
  NO_CONTENT: 204,
  OK: 200
} as const

const logoServer: LogoServer = new LogoServer({
  DEBUG: env.DEBUG,
  LOGO_NAME: env.LOGO_NAME,
  LOGO_PATH: env.LOGO_PATH
} satisfies ILogoServerConfig)

if (!env.TEST_FULL) {
  spyOn(console, "info").mockReturnValue(undefined)
}

const getPort = (): number => {
  const port = getTestingPort()

  if (port === null) {
    throw new Error("Invalid port")
  }

  return port
}

describe("index", (): void => {
  describe("server", (): void => {
    beforeEach(async (): Promise<void> => {
      await logoServer.start()
    })

    afterEach(async (): Promise<void> => {
      await logoServer.stop()
    })

    test("logo", async (): Promise<void> => {
      await logoServer.start() // for coverage

      const response = await fetch(new Request(`http://localhost:${getPort()}/${env.LOGO_NAME}`))

      expect(response.status).toBe(HttpStatus.OK)
      expect(response.headers.get("content-type")).toStartWith("image/")

      await logoServer.stop() // for coverage
    })

    test("favicon", async (): Promise<void> => {
      const response = await fetch(new Request(`http://localhost:${getPort()}/favicon.ico`))

      expect(response.status).toBe(HttpStatus.NO_CONTENT)
      expect(await response.text()).toBeEmpty()
    })
  })

  test("invalid port", async (): Promise<void> => {
    const invalidServer = new LogoServer({
      LOGO_NAME: env.LOGO_NAME,
      LOGO_PORT: -1
    } satisfies ILogoServerConfig)

    let error: unknown

    try {
      await invalidServer.start()
    } catch (e: unknown) {
      error = e
    }

    expect(error).toBeInstanceOf(RangeError)
  })

  test("invalid logo", (): void => {
    expect((): LogoServer => new LogoServer({ LOGO_NAME: "logo.test" } satisfies ILogoServerConfig)).toThrow(
      "Invalid LOGO_NAME"
    )
  })
})
