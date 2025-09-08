
import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { User } from './users/user.entity';
import { Product } from './products/product.entity';
import * as bcrypt from 'bcrypt';
import 'dotenv/config';

const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL || 'postgres://ia_user:ia_pass@localhost:5432/ia_db',
  entities: [User, Product],
  synchronize: true,
});

async function main() {
  await AppDataSource.initialize();
  const userRepo = AppDataSource.getRepository(User);
  const productRepo = AppDataSource.getRepository(Product);

  const adminEmail = 'admin@demo.com';
  let admin = await userRepo.findOne({ where: { email: adminEmail } });
  if (!admin) {
    const passwordHash = await bcrypt.hash('admin123', 10);
    admin = userRepo.create({ email: adminEmail, passwordHash, role: 'admin' });
    await userRepo.save(admin);
    console.log('Admin user created => admin@demo.com / admin123');
  } else {
    console.log('Admin user already exists');
  }

  const count = await productRepo.count();
  if (count === 0) {
    const samples = [
      { name: 'Antena UHF Pro', sku: 'ANT-UHF-001', price: 120.50, stock: 10 },
      { name: 'Cable Coaxial RG6', sku: 'CB-RG6-100', price: 35.99, stock: 50 },
      { name: 'Router DualBand', sku: 'RTR-DB-200', price: 89.00, stock: 15 },
    ];
    await productRepo.save(samples);
    console.log('Sample products inserted');
  }

  await AppDataSource.destroy();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
