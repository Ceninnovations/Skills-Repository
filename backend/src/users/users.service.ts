import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import { User, UserDocument } from './schemas/user.schema';
import { Role } from '../common/enums';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private readonly userModel: Model<UserDocument>) {}

  findByEmailWithSecret(email: string) {
    return this.userModel
      .findOne({ email: email.toLowerCase() })
      .select('+passwordHash +refreshTokenHash')
      .exec();
  }

  findByIdWithSecret(id: string) {
    return this.userModel.findById(id).select('+refreshTokenHash').exec();
  }

  findById(id: string) {
    return this.userModel.findById(id).exec();
  }

  findAll() {
    return this.userModel.find().sort({ createdAt: -1 }).exec();
  }

  async create(data: {
    name: string;
    email: string;
    password: string;
    role?: Role;
  }) {
    const passwordHash = await bcrypt.hash(data.password, 10);
    return this.userModel.create({
      name: data.name,
      email: data.email.toLowerCase(),
      passwordHash,
      role: data.role ?? Role.Viewer,
    });
  }

  async setRefreshTokenHash(userId: string, token: string | null) {
    const hash = token ? await bcrypt.hash(token, 10) : null;
    await this.userModel.updateOne({ _id: userId }, { refreshTokenHash: hash }).exec();
  }

  async ensureSuperAdmin(data: { name: string; email: string; password: string }) {
    const existing = await this.userModel.findOne({ email: data.email.toLowerCase() }).exec();
    if (existing) return existing;
    return this.create({ ...data, role: Role.SuperAdmin });
  }

  async updateRole(id: string, role: Role) {
    const user = await this.userModel
      .findByIdAndUpdate(id, { role }, { new: true })
      .exec();
    if (!user) throw new NotFoundException('User not found');
    return user;
  }
}
