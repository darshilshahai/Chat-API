import { Request, Response, NextFunction } from "express";
import { ZodType, flattenError } from "zod";

export function validate(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
       res
        .status(400)
        .json({
          message: "Validation error",
          errors: flattenError(result.error).fieldErrors,
        });

        return;
    }

    req.body = result.data;
    next();
  };
}
