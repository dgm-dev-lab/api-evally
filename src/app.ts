import { join } from 'node:path'
import AutoLoad, { AutoloadPluginOptions } from '@fastify/autoload'
import { FastifyPluginAsync, FastifyServerOptions } from 'fastify'

export interface AppOptions extends FastifyServerOptions, Partial<AutoloadPluginOptions> {

}
// Pass --options via CLI arguments in command to enable these options.
const options: AppOptions = {
}

const app: FastifyPluginAsync<AppOptions> = async (
  fastify,
  opts
): Promise<void> => {
  // Carrega todos os plugins definidos no diretório 'plugins'
  void fastify.register(AutoLoad, {
    dir: join(__dirname, 'plugins'),
    options: opts
  })

  // Carrega todas as rotas definidas no diretório 'routes'
  void fastify.register(AutoLoad, {
    dir: join(__dirname, 'routes'), // O autoload ainda aponta para o diretório
    options: opts // Mas ele irá carregar o index.ts por padrão como o plugin principal
  })
}

export default app
export { app, options }
