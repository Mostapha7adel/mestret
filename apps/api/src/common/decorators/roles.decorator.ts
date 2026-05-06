import { SetMetadata } from '@nestjs/common';
import { AppRole, ROLES_KEY } from '@/common/constants/roles';

export const Roles = (...roles: AppRole[]) => SetMetadata(ROLES_KEY, roles);
