import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'
import fs from 'fs'

dotenv.config()

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY
)

const FILE_PATH = './data/cooking_techniques_smoker_v1.json'

async function main() {
  try {
    if (!process.env.SUPABASE_URL) {
      throw new Error('SUPABASE_URL is missing from .env')
    }

    if (!process.env.SUPABASE_SECRET_KEY) {
      throw new Error('SUPABASE_SECRET_KEY is missing from .env')
    }

    const rawText = fs.readFileSync(FILE_PATH, 'utf8')
    const raw = JSON.parse(rawText)

    if (!raw.items || !Array.isArray(raw.items)) {
      throw new Error('JSON file is missing an items array.')
    }

    const payload = raw.items.map((item) => ({
      item_type: item.item_type,
      data: item.data
    }))

    const { data, error } = await supabase
      .from('extracted_items')
      .insert(payload)
      .select()

    if (error) {
      throw error
    }

    console.log(`Inserted ${data.length} rows successfully.`)
  } catch (err) {
    console.error('Load failed:')
    console.error(err.message || err)
  }
}

main()