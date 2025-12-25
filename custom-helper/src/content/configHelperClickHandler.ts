import { CustomHandlerFunction } from '../common/types';

type HanderList = {
  name: string, hander: CustomHandlerFunction
}

// t66y　连接批处理
function addRewriteAtagHander(handerList: HanderList[]) {

  handerList.push({
    name: 'rewriteAtagAutoBatch',
    hander: (value, helper) => {

      if (typeof value === 'object') {
        let elementList: Element[] = Array.from(value);

        elementList.filter((ele, idx) => ele instanceof HTMLAnchorElement && ele.href.indexOf('https://2023.redircdn.com/?') > -1);
        
        elementList.forEach(element => {
          // 检查元素是否为 HTMLAnchorElement 类型
          if (element instanceof HTMLAnchorElement) {

            let newHref = element.href;

            newHref = newHref.replace('https://2023.redircdn.com/?', '')
              .replaceAll('______', '.').replace('&z', '');

            element.href = newHref;
          }
        });


      }

    }
  });
}


function genCustomHanders() {

  const customHandlerArr: { name: string, hander: CustomHandlerFunction }[] = [];

  addRewriteAtagHander(customHandlerArr);

  return customHandlerArr;
}

export {
  genCustomHanders
}