import faker from 'faker'
import { Response, Request } from 'express'

interface ITransactionData {
  orderId: string
  timestamp: number
  username: string
  price: number
  status: string
  day: string
  businessLine: string
}

const transactionList: ITransactionData[] = []
const transactionCount = 50
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const businessLines = ['Technology', 'Marketing', 'Sales', 'Administration', 'Support']

for (let i = 0; i < transactionCount; i++) {
  transactionList.push({
    orderId: faker.datatype.uuid(),
    status: faker.random.arrayElement(['success', 'pending', 'exception']),
    timestamp: faker.date.past().getTime(),
    username: faker.name.findName(),
    price: parseFloat(faker.finance.amount(1000, 15000, 2)),
    day: faker.random.arrayElement(days),
    businessLine: faker.random.arrayElement(businessLines)
  })
}

export const getTransactions = (req: Request, res: Response) => {
  let items = [...transactionList]

  const { day, businessLine, status } = req.query as any

  if (day) {
    items = items.filter(item => item.day === day)
  }
  if (businessLine) {
    items = items.filter(item => item.businessLine === businessLine)
  }
  if (status) {
    items = items.filter(item => item.status === status)
  }

  return res.json({
    code: 20000,
    data: {
      total: items.length,
      items: items.slice(0, 8)
    }
  })
}
