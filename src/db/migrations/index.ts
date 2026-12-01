import { sql as init } from './001_init';

/** Index + 1 is the user_version each migration brings the database to. */
export const migrations: readonly string[] = [init];
