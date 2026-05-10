/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as _session from "../_session.js";
import type * as admin from "../admin.js";
import type * as aiCredits from "../aiCredits.js";
import type * as bootstrap from "../bootstrap.js";
import type * as children from "../children.js";
import type * as devTeachers from "../devTeachers.js";
import type * as domains from "../domains.js";
import type * as favorites from "../favorites.js";
import type * as groups from "../groups.js";
import type * as kindergartens from "../kindergartens.js";
import type * as mappings from "../mappings.js";
import type * as savedReports from "../savedReports.js";
import type * as seed from "../seed.js";
import type * as seedData from "../seedData.js";
import type * as tasks from "../tasks.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  _session: typeof _session;
  admin: typeof admin;
  aiCredits: typeof aiCredits;
  bootstrap: typeof bootstrap;
  children: typeof children;
  devTeachers: typeof devTeachers;
  domains: typeof domains;
  favorites: typeof favorites;
  groups: typeof groups;
  kindergartens: typeof kindergartens;
  mappings: typeof mappings;
  savedReports: typeof savedReports;
  seed: typeof seed;
  seedData: typeof seedData;
  tasks: typeof tasks;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
