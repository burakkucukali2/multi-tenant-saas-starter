import type { IAuthService } from "@services/interfaces/auth";
import type { IStorageService } from "@services/interfaces/storage";
import {
  createBrowserAuthService,
  createBrowserStorageService,
} from "@services/provider/registry-browser";

let browserAuthServiceInstance: IAuthService | undefined;
let browserStorageServiceInstance: IStorageService | undefined;

function getBrowserAuthServiceInstance(): IAuthService {
  if (!browserAuthServiceInstance) {
    browserAuthServiceInstance = createBrowserAuthService();
  }
  return browserAuthServiceInstance;
}

function getBrowserStorageServiceInstance(): IStorageService {
  if (!browserStorageServiceInstance) {
    browserStorageServiceInstance = createBrowserStorageService();
  }
  return browserStorageServiceInstance;
}

export const browserAuthService: IAuthService = new Proxy({} as IAuthService, {
  get(_target, property, receiver) {
    const value = Reflect.get(getBrowserAuthServiceInstance(), property, receiver);
    return typeof value === "function" ? value.bind(getBrowserAuthServiceInstance()) : value;
  },
});

export const browserStorageService: IStorageService = new Proxy({} as IStorageService, {
  get(_target, property, receiver) {
    const value = Reflect.get(getBrowserStorageServiceInstance(), property, receiver);
    return typeof value === "function" ? value.bind(getBrowserStorageServiceInstance()) : value;
  },
});
