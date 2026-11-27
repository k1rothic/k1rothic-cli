export * as K1rothicWorkerd from "./workerd"

import { Effect, Layer } from "effect"
import type { Config, Scope } from "effect"
import { WorkerdProfile } from "../internal/workerd"
import { K1rothic } from "./k1rothic"

export type Configuration = WorkerdProfile.Configuration

export interface CreateOptions<R = never> extends WorkerdProfile.Options {
  readonly log?: K1rothic.CreateOptions["log"]
  readonly plugins?: K1rothic.CreateOptions["plugins"]
  readonly workspaceProviders?: K1rothic.CreateOptions["workspaceProviders"]
  readonly instances?: K1rothic.CreateOptions<R>["instances"]
}

export type Interface = K1rothic.Interface & {
  /** Suspends any workspaces past their idle threshold; run from the Durable Object's `alarm()` method. */
  readonly alarm: Effect.Effect<void>
}

export const create = <R = never>(
  options: CreateOptions<R>,
): Effect.Effect<Interface, Config.ConfigError | Error, Scope.Scope | R> => {
  const profile = WorkerdProfile.make(options)
  return K1rothic.create(
    {
      ...profile.options,
      log: options.log,
      plugins: options.plugins,
      workspaceProviders: options.workspaceProviders,
      instances: options.instances,
    },
    { overrides: profile.replacements },
  ).pipe(
    Effect.map((k1rothic) => ({
      ...k1rothic,
      alarm: Effect.asVoid(k1rothic.workspace.suspendIdle()),
    })),
  )
}

export const layer = <R = never>(
  options: CreateOptions<R>,
): Layer.Layer<K1rothic.Service, Config.ConfigError | Error, Exclude<R, Scope.Scope>> =>
  Layer.effect(K1rothic.Service, create(options))

export type Requirements = Scope.Scope
