<template>
  <div class="app-container">
    <!-- 顶部搜索 -->
    <el-form v-show="showSearch" ref="queryRef" :inline="true" :model="queryParams" label-width="68px">
      <el-form-item label="菜品名称" prop="name">
        <el-input
            v-model="queryParams.name"
            clearable
            placeholder="请输入菜品名称"
            @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="菜品分类" prop="categoryId">
        <el-select v-model="queryParams.categoryId" placeholder='请选择分类' style="width:200px">
          <el-option
              v-for="item in categoryList"
              :key="item.categoryId"
              :label="item.name"
              :value="item.categoryId"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button icon="Search" type="primary" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 顶部按钮 -->
    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
            icon="Plus"
            plain
            type="primary"
            @click="handleAdd"
        >新增
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
            :disabled="single"
            icon="Edit"
            plain
            type="success"
            @click="handleUpdate"
        >修改
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
            :disabled="multiple"
            icon="Delete"
            plain
            type="danger"
            @click="handleDelete"
        >删除
        </el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
            icon="Download"
            plain
            type="warning"
            @click="handleExport"
        >导出
        </el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <!-- 表格 -->
    <el-table ref="table" v-loading="loading" :data="dishesList"
              border highlight-current-row @row-click="clickRow" @selection-change="handleSelectionChange">
      <el-table-column align="center" type="selection" width="55"/>
      <el-table-column :index="indexMethod" align="center" label="序号" type="index"/>
      <!-- 菜品ID可删除不显示 -->
      <el-table-column align="center" label="菜品ID" prop="dishesId"/>

      <el-table-column align="center" label="菜品名称" prop="name"/>
      <el-table-column align="center" label="描述" prop="description"/>
      <el-table-column align="center" label="价格" prop="price"/>
      <el-table-column align="center" label="图片" prop="image" width="100">
        <template #default="scope">
          <image-preview :height="50" :src="scope.row.image" :width="50"/>
        </template>
      </el-table-column>
      <el-table-column align="center" label="菜品分类" prop="categoryName"/>
      <el-table-column align="center" class-name="small-padding fixed-width" label="操作">
        <template #default="scope">
          <el-button icon="Edit" link type="primary" @click="handleUpdate(scope.row)">修改</el-button>
          <el-button icon="Delete" link type="primary" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页组件 -->
    <pagination
        v-show="total>0"
        v-model:limit="queryParams.pageSize"
        v-model:page="queryParams.pageNum"
        :total="total"
        @pagination="getList"
    />

    <!-- 添加或修改菜品对话框 -->
    <vxe-modal v-model="open" :title="title" resize show-maximize showFooter width="500px">
      <el-form ref="dishesRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="菜品名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入菜品名称"/>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" placeholder="请输入内容" type="textarea"/>
        </el-form-item>
        <el-form-item label="价格" prop="price">
          <el-input v-model="form.price" placeholder="请输入价格"/>
        </el-form-item>
        <el-form-item label="图片" prop="image">
          <image-upload v-model="form.image"/>
        </el-form-item>

        <!-- 添加或修改菜品对话框 -->
        <el-form-item label="菜品分类" prop="categoryId">
          <el-select v-model="form.categoryId" placeholder='请选择分类'>
            <el-option
                v-for="item in categoryList"
                :key="item.categoryId"
                :label="item.name"
                :value="item.categoryId"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </vxe-modal>
  </div>
</template>

<script name="Dishes" setup>
import {listDishes, getDishes, delDishes, addDishes, updateDishes} from "@/api/canteen/dishes"
import {getToken} from "@/utils/auth.js";

const baseURL = import.meta.env.VITE_APP_BASE_API

const {proxy} = getCurrentInstance()

const dishesList = ref([])
const open = ref(false)
const loading = ref(true)
const showSearch = ref(true)
const ids = ref([])
const single = ref(true)
const multiple = ref(true)
const total = ref(0)
const title = ref("")
const selectedRow = ref(null)

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    name: null,
    categoryId: null
  },
  rules: {
    name: [
      {required: true, message: "菜品名称不能为空", trigger: "blur"}
    ],
    description: [
      {required: true, message: "描述不能为空", trigger: "blur"}
    ],
    price: [
      {required: true, message: "价格不能为空", trigger: "blur"}
    ],
    image: [
      {required: true, message: "图片不能为空", trigger: "blur"}
    ],
    categoryId: [
      {required: true, message: "分类ID不能为空", trigger: "blur"}
    ]
  }
})

const {queryParams, form, rules} = toRefs(data)

import {selectAllCategory} from "@/api/canteen/category.js";

//分类列表数据
const categoryList = ref([])

//组件挂载完之后执行
onMounted(() => {
  //查询所有分类
  selectAllCategory().then(res => {
    //将分类列表数据赋值给变量
    categoryList.value = res.data
  })
})
//点击行 获取行
const clickRow = (row) => {
  selectedRow.value = row; // 更新选中的行
  const table = proxy.$refs.table;
  // 清除所有已选中的行
  table.clearSelection();
  // 选中当前点击的行
  table.toggleRowSelection(row, true);
}

/** 自定义序号 */
const indexMethod = (index) => {
  let pageNum = queryParams.value.pageNum - 1;
  if ((pageNum !== -1 && pageNum !== 0)) {
    return (index + 1) + (pageNum * queryParams.value.pageSize);
  } else {
    return (index + 1)
  }
}

/** 查询菜品列表 */
const getList = () => {
  loading.value = true
  listDishes(queryParams.value).then(response => {
    dishesList.value = response.rows
    total.value = response.total
    loading.value = false
  })
}

// 取消按钮
const cancel = () => {
  open.value = false
  reset()
}

// 表单重置
const reset = () => {
  form.value = {
    dishesId: null,
    name: null,
    description: null,
    price: null,
    image: null,
    categoryId: null
  }
  proxy.resetForm("dishesRef")
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.value.pageNum = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  proxy.resetForm("queryRef")
  handleQuery()
}

// 多选框选中数据
const handleSelectionChange = (selection) => {
  ids.value = selection.map(item => item.dishesId)
  single.value = selection.length != 1
  multiple.value = !selection.length
}

/** 新增按钮操作 */
const handleAdd = () => {
  reset()
  open.value = true
  title.value = "添加菜品"
}

/** 修改按钮操作 */
const handleUpdate = (row) => {
  reset()
  const _dishesId = row.dishesId || ids.value
  getDishes(_dishesId).then(response => {
    form.value = response.data
    open.value = true
    title.value = "修改菜品"
  })
}

/** 提交按钮 */
const submitForm = () => {
  proxy.$refs["dishesRef"].validate(valid => {
    if (valid) {
      if (form.value.dishesId != null) {
        updateDishes(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功")
          open.value = false
          getList()
        })
      } else {
        addDishes(form.value).then(response => {
          proxy.$modal.msgSuccess("新增成功")
          open.value = false
          getList()
        })
      }
    }
  })
}

/** 删除按钮操作 */
const handleDelete = (row) => {
  const _dishesIds = row.dishesId || ids.value
  proxy.$modal.confirm('是否确认删除该项数据？').then(function () {
    return delDishes(_dishesIds)
  }).then(() => {
    getList()
    proxy.$modal.msgSuccess("删除成功")
  }).catch(() => {
  })
}

/** 导出按钮操作 */
const handleExport = () => {
  proxy.download('canteen/dishes/export', {
    ...queryParams.value
  }, `dishes_${new Date().getTime()}.xlsx`)
}

getList()
</script>
