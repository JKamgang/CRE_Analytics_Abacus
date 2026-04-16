import { PrismaClient } from '@prisma/client'
import atlantaData from '../public/data/atlanta-projects.json'
import dcData from '../public/data/dc-projects.json'
import cremiData from '../public/data/cremi-index.json'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Seed Atlanta projects
  for (const project of atlantaData) {
    await prisma.project.upsert({
      where: { id: `atl-${project.name.replace(/\s+/g, '-').toLowerCase().slice(0, 30)}` },
      update: {
        name: project.name,
        region: project.region,
        sector: project.sector,
        status: project.status,
        value: project.value,
        units: project.units,
        sqft: project.sqft,
        latitude: project.latitude,
        longitude: project.longitude,
        deliveryYear: project.deliveryYear,
        address: project.address,
        developer: project.developer,
        dataSource: 'csv',
      },
      create: {
        id: `atl-${project.name.replace(/\s+/g, '-').toLowerCase().slice(0, 30)}`,
        name: project.name,
        region: project.region,
        sector: project.sector,
        status: project.status,
        value: project.value,
        units: project.units,
        sqft: project.sqft,
        latitude: project.latitude,
        longitude: project.longitude,
        deliveryYear: project.deliveryYear,
        address: project.address,
        developer: project.developer,
        dataSource: 'csv',
      },
    })
  }
  console.log(`Seeded ${atlantaData.length} Atlanta projects`)

  // Seed DC projects
  for (const project of dcData) {
    await prisma.project.upsert({
      where: { id: `dc-${project.name.replace(/\s+/g, '-').toLowerCase().slice(0, 30)}` },
      update: {
        name: project.name,
        region: project.region,
        sector: project.sector,
        status: project.status,
        value: project.value,
        units: project.units,
        sqft: project.sqft,
        latitude: project.latitude,
        longitude: project.longitude,
        deliveryYear: project.deliveryYear,
        address: project.address,
        developer: project.developer,
        dataSource: 'csv',
      },
      create: {
        id: `dc-${project.name.replace(/\s+/g, '-').toLowerCase().slice(0, 30)}`,
        name: project.name,
        region: project.region,
        sector: project.sector,
        status: project.status,
        value: project.value,
        units: project.units,
        sqft: project.sqft,
        latitude: project.latitude,
        longitude: project.longitude,
        deliveryYear: project.deliveryYear,
        address: project.address,
        developer: project.developer,
        dataSource: 'csv',
      },
    })
  }
  console.log(`Seeded ${dcData.length} DC projects`)

  // Seed CREMI data
  for (const entry of cremiData) {
    const id = `cremi-${entry.region}-${entry.date.slice(0, 4)}`
    await prisma.cremiIndex.upsert({
      where: { id },
      update: {
        region: entry.region,
        date: new Date(entry.date),
        value: entry.value,
        delta: entry.delta,
      },
      create: {
        id,
        region: entry.region,
        date: new Date(entry.date),
        value: entry.value,
        delta: entry.delta,
      },
    })
  }
  console.log(`Seeded ${cremiData.length} CREMI entries`)

  // Seed default app settings
  await prisma.appSetting.upsert({
    where: { id: 'data-source-mode' },
    update: { key: 'dataSourceMode', value: 'csv' },
    create: { id: 'data-source-mode', key: 'dataSourceMode', value: 'csv' },
  })
  console.log('Seeded app settings')

  console.log('Database seeding complete!')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
