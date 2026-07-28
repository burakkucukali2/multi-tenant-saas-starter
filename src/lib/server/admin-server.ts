import { cache } from "react";

import { createAdminContext } from "@lib/server/admin-context";

export const getAdminServerContext = cache(createAdminContext);
