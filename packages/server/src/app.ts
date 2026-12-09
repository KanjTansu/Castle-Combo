import { fileURLToPath } from 'node:url';
import express from 'express';
import { Server } from '@colyseus/core';
import { WebSocketTransport } from '@colyseus/ws-transport';
import { TableRoom } from './TableRoom.ts';

const clientDist = fileURLToPath(new URL('../../client/dist', import.meta.url));

export function createServer() {
  const server = new Server({
    transport: new WebSocketTransport(),
    greet: false,
    express: (app) => {
      app.use(express.static(clientDist));
    },
  });
  server.define('table', TableRoom);
  return server;
}
