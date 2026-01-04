import dgram from 'react-native-udp';

const WIZ_PORT = 38899;
const DISCOVERY_TIMEOUT = 3000;
const COMMAND_TIMEOUT = 2000;

export interface WizBulb {
  ip: string;
  mac: string;
  state: boolean;
  dimming?: number;
  temp?: number;
}

export interface WizResponse {
  method: string;
  env?: string;
  result?: {
    mac?: string;
    success?: boolean;
    state?: boolean;
    dimming?: number;
    temp?: number;
    rssi?: number;
  };
}

class WizProtocol {
  private socket: any = null;
  private responseCallbacks: Map<string, (response: WizResponse) => void> = new Map();

  private createSocket(): Promise<any> {
    return new Promise((resolve, reject) => {
      const socket = dgram.createSocket({ type: 'udp4' });

      socket.on('error', (err: Error) => {
        console.error('Socket error:', err);
        reject(err);
      });

      socket.on('message', (data: Buffer, rinfo: { address: string }) => {
        try {
          const response: WizResponse = JSON.parse(data.toString());
          const callback = this.responseCallbacks.get(rinfo.address);
          if (callback) {
            callback(response);
          }
          // Also check for broadcast responses
          const broadcastCallback = this.responseCallbacks.get('broadcast');
          if (broadcastCallback) {
            broadcastCallback({ ...response, result: { ...response.result, mac: response.result?.mac || '' } });
            // Store IP with response
            (response as any)._ip = rinfo.address;
            broadcastCallback(response);
          }
        } catch (e) {
          console.error('Parse error:', e);
        }
      });

      socket.bind(0, (err: Error | null) => {
        if (err) {
          reject(err);
        } else {
          socket.setBroadcast(true);
          resolve(socket);
        }
      });
    });
  }

  async discover(broadcastAddress: string = '255.255.255.255'): Promise<WizBulb[]> {
    const socket = await this.createSocket();
    const bulbs: WizBulb[] = [];
    const seen = new Set<string>();

    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        socket.close();
        resolve(bulbs);
      }, DISCOVERY_TIMEOUT);

      socket.on('message', (data: Buffer, rinfo: { address: string }) => {
        try {
          const response: WizResponse = JSON.parse(data.toString());
          if (response.method === 'registration' && response.result?.mac && !seen.has(rinfo.address)) {
            seen.add(rinfo.address);
            bulbs.push({
              ip: rinfo.address,
              mac: response.result.mac,
              state: false,
            });
          }
        } catch (e) {
          // ignore
        }
      });

      const message = JSON.stringify({
        method: 'registration',
        params: {
          phoneMac: 'AAAAAAAAAAAA',
          register: false,
          phoneIp: '1.2.3.4',
        },
      });

      const buffer = Buffer.from(message);
      socket.send(buffer, 0, buffer.length, WIZ_PORT, broadcastAddress, (err: Error | null) => {
        if (err) {
          clearTimeout(timeout);
          socket.close();
          resolve([]);
        }
      });
    });
  }

  async getState(ip: string): Promise<WizBulb | null> {
    const socket = await this.createSocket();

    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        socket.close();
        resolve(null);
      }, COMMAND_TIMEOUT);

      socket.on('message', (data: Buffer, rinfo: { address: string }) => {
        if (rinfo.address === ip) {
          try {
            const response: WizResponse = JSON.parse(data.toString());
            if (response.method === 'getPilot' && response.result) {
              clearTimeout(timeout);
              socket.close();
              resolve({
                ip,
                mac: response.result.mac || '',
                state: response.result.state || false,
                dimming: response.result.dimming,
                temp: response.result.temp,
              });
            }
          } catch (e) {
            // ignore
          }
        }
      });

      const message = JSON.stringify({
        method: 'getPilot',
        params: {},
      });

      const buffer = Buffer.from(message);
      socket.send(buffer, 0, buffer.length, WIZ_PORT, ip, (err: Error | null) => {
        if (err) {
          clearTimeout(timeout);
          socket.close();
          resolve(null);
        }
      });
    });
  }

  async setState(ip: string, state: boolean): Promise<boolean> {
    const socket = await this.createSocket();

    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        socket.close();
        resolve(false);
      }, COMMAND_TIMEOUT);

      socket.on('message', (data: Buffer, rinfo: { address: string }) => {
        if (rinfo.address === ip) {
          try {
            const response: WizResponse = JSON.parse(data.toString());
            if (response.method === 'setPilot' && response.result?.success) {
              clearTimeout(timeout);
              socket.close();
              resolve(true);
            }
          } catch (e) {
            // ignore
          }
        }
      });

      const message = JSON.stringify({
        method: 'setPilot',
        params: { state },
      });

      const buffer = Buffer.from(message);
      socket.send(buffer, 0, buffer.length, WIZ_PORT, ip, (err: Error | null) => {
        if (err) {
          clearTimeout(timeout);
          socket.close();
          resolve(false);
        }
      });
    });
  }
}

export const wizProtocol = new WizProtocol();
