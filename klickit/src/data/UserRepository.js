// Users need one extra query (find by email), so they get their own repository.
// Other collections can use the plain Repository class unless they need extra queries.

import { Repository } from './Repository.js';

export class UserRepository extends Repository {
  constructor(storage, seedLoader) {
    super('users', storage, seedLoader);
  }

  async findByEmail(email) {
    const wanted = email.trim().toLowerCase();
    const matches = await this.findWhere((user) => user.email.toLowerCase() === wanted);
    return matches[0] ?? null;
  }
}
