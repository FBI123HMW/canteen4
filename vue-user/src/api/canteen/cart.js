import request from '@/utils/request'

// 查询购物车列表
export function listCart(query) {
  return request({
    url: '/canteen/cart/list',
    method: 'get',
    params: query
  })
}

// 查询购物车详细
export function getCart(cartId) {
  return request({
    url: '/canteen/cart/' + cartId,
    method: 'get'
  })
}

// 新增购物车
export function addCart(data) {
  return request({
    url: '/canteen/cart',
    method: 'post',
    data: data
  })
}

// 修改购物车
export function updateCart(data) {
  return request({
    url: '/canteen/cart',
    method: 'put',
    data: data
  })
}

// 删除购物车
export function delCart(cartId) {
  return request({
    url: '/canteen/cart/' + cartId,
    method: 'delete'
  })
}
// 查询用户个人的购物车列表
export function selectMyCartList() {
  return request({
    url: '/canteen/cart/selectMyCartList',
    method: 'get'
  })
}
