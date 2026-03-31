import { PrismaClient, Role, Condition } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Limpar tudo
  await prisma.wishlistMatch.deleteMany();
  await prisma.wishlist.deleteMany();
  await prisma.review.deleteMany();
  await prisma.book.deleteMany();
  await prisma.store.deleteMany();
  await prisma.user.deleteMany();

  const password = await bcrypt.hash('123456', 12);

  // Admin
  const admin = await prisma.user.create({
    data: {
      name: 'Admin LDG',
      email: 'admin@ldg.shop',
      password,
      role: Role.ADMIN,
    },
  });

  // Lojistas
  const owner1 = await prisma.user.create({
    data: {
      name: 'Carlos Silva',
      email: 'carlos@sebo.com',
      password,
      role: Role.STORE_OWNER,
    },
  });

  const owner2 = await prisma.user.create({
    data: {
      name: 'Maria Santos',
      email: 'maria@sebo.com',
      password,
      role: Role.STORE_OWNER,
    },
  });

  const owner3 = await prisma.user.create({
    data: {
      name: 'João Oliveira',
      email: 'joao@sebo.com',
      password,
      role: Role.STORE_OWNER,
    },
  });

  // Cliente
  const customer = await prisma.user.create({
    data: {
      name: 'Ana Costa',
      email: 'ana@email.com',
      password,
      role: Role.CUSTOMER,
    },
  });

  // Sebos
  const sebo1 = await prisma.store.create({
    data: {
      name: 'Sebo do Carlos',
      slug: 'sebo-do-carlos',
      description: 'Sebo especializado em literatura brasileira e clássicos universais. Funcionando desde 1998.',
      address: 'Rua das Flores, 123',
      city: 'Rio de Janeiro',
      state: 'RJ',
      zipCode: '21810-000',
      phone: '(21) 99999-1234',
      openingHours: 'Seg-Sex: 9h-18h | Sáb: 9h-13h',
      latitude: -22.8762,
      longitude: -43.3397,
      approved: true,
      ownerId: owner1.id,
    },
  });

  const sebo2 = await prisma.store.create({
    data: {
      name: 'Livraria da Maria',
      slug: 'livraria-da-maria',
      description: 'Acervo com mais de 5.000 títulos entre ficção, não-ficção e quadrinhos.',
      address: 'Av. Brasil, 456',
      city: 'Rio de Janeiro',
      state: 'RJ',
      zipCode: '21040-020',
      phone: '(21) 98888-5678',
      openingHours: 'Seg-Sáb: 10h-20h',
      latitude: -22.8533,
      longitude: -43.3553,
      approved: true,
      ownerId: owner2.id,
    },
  });

  const sebo3 = await prisma.store.create({
    data: {
      name: 'Sebo Cultura Pop',
      slug: 'sebo-cultura-pop',
      description: 'Quadrinhos, mangás, livros de ficção científica e fantasia.',
      address: 'Rua do Comércio, 789',
      city: 'São Paulo',
      state: 'SP',
      zipCode: '01010-000',
      phone: '(11) 97777-9012',
      openingHours: 'Ter-Dom: 11h-21h',
      latitude: -23.5505,
      longitude: -46.6333,
      approved: true,
      ownerId: owner3.id,
    },
  });

  // Livros do Sebo 1
  await prisma.book.createMany({
    data: [
      { title: 'Dom Casmurro', author: 'Machado de Assis', isbn: '9788525406989', condition: Condition.GOOD, price: 15.0, quantity: 3, storeId: sebo1.id },
      { title: 'Memórias Póstumas de Brás Cubas', author: 'Machado de Assis', isbn: '9788525410474', condition: Condition.FAIR, price: 12.0, quantity: 2, storeId: sebo1.id },
      { title: 'Grande Sertão: Veredas', author: 'Guimarães Rosa', isbn: '9788520923382', condition: Condition.LIKE_NEW, price: 35.0, quantity: 1, storeId: sebo1.id },
      { title: 'O Cortiço', author: 'Aluísio Azevedo', isbn: '9788572326728', condition: Condition.GOOD, price: 10.0, quantity: 4, storeId: sebo1.id },
      { title: 'Vidas Secas', author: 'Graciliano Ramos', isbn: '9788501006738', condition: Condition.NEW, price: 20.0, quantity: 2, storeId: sebo1.id },
      { title: 'Capitães da Areia', author: 'Jorge Amado', isbn: '9788503012300', condition: Condition.GOOD, price: 18.0, quantity: 1, storeId: sebo1.id },
      { title: '1984', author: 'George Orwell', isbn: '9788535914849', condition: Condition.LIKE_NEW, price: 25.0, quantity: 2, storeId: sebo1.id },
    ],
  });

  // Livros do Sebo 2
  await prisma.book.createMany({
    data: [
      { title: 'Dom Casmurro', author: 'Machado de Assis', isbn: '9788525406989', condition: Condition.LIKE_NEW, price: 22.0, quantity: 1, storeId: sebo2.id },
      { title: 'O Alquimista', author: 'Paulo Coelho', isbn: '9788532511010', condition: Condition.GOOD, price: 15.0, quantity: 3, storeId: sebo2.id },
      { title: 'Harry Potter e a Pedra Filosofal', author: 'J.K. Rowling', isbn: '9788532530783', condition: Condition.NEW, price: 30.0, quantity: 2, storeId: sebo2.id },
      { title: 'O Senhor dos Anéis', author: 'J.R.R. Tolkien', isbn: '9788595084759', condition: Condition.FAIR, price: 40.0, quantity: 1, storeId: sebo2.id },
      { title: '1984', author: 'George Orwell', isbn: '9788535914849', condition: Condition.GOOD, price: 18.0, quantity: 1, storeId: sebo2.id },
      { title: 'Cem Anos de Solidão', author: 'Gabriel García Márquez', isbn: '9788501012173', condition: Condition.GOOD, price: 22.0, quantity: 2, storeId: sebo2.id },
    ],
  });

  // Livros do Sebo 3
  await prisma.book.createMany({
    data: [
      { title: 'Naruto Vol. 1', author: 'Masashi Kishimoto', isbn: '9788542612160', condition: Condition.LIKE_NEW, price: 20.0, quantity: 5, storeId: sebo3.id },
      { title: 'One Piece Vol. 1', author: 'Eiichiro Oda', isbn: '9788542613292', condition: Condition.NEW, price: 22.0, quantity: 3, storeId: sebo3.id },
      { title: 'O Guia do Mochileiro das Galáxias', author: 'Douglas Adams', isbn: '9788599296578', condition: Condition.GOOD, price: 25.0, quantity: 2, storeId: sebo3.id },
      { title: 'Duna', author: 'Frank Herbert', isbn: '9788576572008', condition: Condition.LIKE_NEW, price: 35.0, quantity: 1, storeId: sebo3.id },
      { title: 'Neuromancer', author: 'William Gibson', isbn: '9788576572015', condition: Condition.FAIR, price: 18.0, quantity: 2, storeId: sebo3.id },
      { title: '1984', author: 'George Orwell', isbn: '9788535914849', condition: Condition.GOOD, price: 20.0, quantity: 3, storeId: sebo3.id },
      { title: 'Dom Casmurro', author: 'Machado de Assis', isbn: '9788525406989', condition: Condition.POOR, price: 8.0, quantity: 1, storeId: sebo3.id },
    ],
  });

  // Avaliações
  await prisma.review.createMany({
    data: [
      { rating: 5, comment: 'Excelente acervo de literatura brasileira! O Carlos é muito atencioso.', userId: customer.id, storeId: sebo1.id },
    ],
  });

  // Wishlist
  await prisma.wishlist.create({
    data: {
      title: 'Quincas Borba',
      author: 'Machado de Assis',
      userId: customer.id,
    },
  });

  console.log('✅ Seed concluído!');
  console.log('');
  console.log('📧 Logins de teste (senha: 123456):');
  console.log('   Admin:   admin@ldg.shop');
  console.log('   Lojista: carlos@sebo.com / maria@sebo.com / joao@sebo.com');
  console.log('   Cliente: ana@email.com');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
