import * as bg from "@bgord/bun";
import type * as VO from "+plans/value-objects";

class MovementNameHasChangedError extends Error {}

type MovementNameHasChangedConfigType = {
  current: VO.MovementNameType | undefined;
  incoming: VO.MovementNameType;
};

class MovementNameHasChangedFactory extends bg.Invariant<MovementNameHasChangedConfigType> {
  passes(config: MovementNameHasChangedConfigType) {
    return config.current !== config.incoming;
  }

  message = "movement.name.has.changed";
  error = MovementNameHasChangedError;
  kind = bg.InvariantFailureKind.forbidden;
}

export const MovementNameHasChanged = new MovementNameHasChangedFactory();
