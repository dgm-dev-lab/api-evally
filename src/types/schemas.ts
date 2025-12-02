// Define apenas a estrutura dos dados para o TypeScript

export interface CreateUserType {
  name: string
  email: string
  password: string
  business_id: string // Adicionando a propriedade que faltava
}

export interface CreateOwnerType {
  name: string
  email: string
  password: string
  business_name: string // Nome do negócio a ser criado
}

export interface LoginType {
  email: string
  password: string
}

export interface UserPayloadType {
  id: number
  name: string
}

export interface CreateProductType {
  name: string
  price: number
  description?: string
}