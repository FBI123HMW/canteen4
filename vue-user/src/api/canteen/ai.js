import request from '@/utils/request'



// 发送消息给ai
export function sendMessageTOAI(data) {
  return request({
    url: '/ai/message',
    method: 'post',
    data: data,
    timeout: 30000
  })
}

