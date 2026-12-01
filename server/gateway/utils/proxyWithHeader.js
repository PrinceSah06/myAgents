import proxy from "express-http-proxy";

export const proxywithHeader = (serviceUrl,options={}) =>
   {
  return proxy(serviceUrl, {
    ...options,
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {

      delete proxyReqOpts.headers["x-user-id"];
      
      if (srcReq.user?.userId) {
        proxyReqOpts.headers["x-user-id"] = String(srcReq.user.userId);
      }
      return proxyReqOpts;
    },
  });
};
