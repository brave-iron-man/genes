import React, { Component, Fragment } from "react";
import {
  Table,
  Checkbox,
  ConfigProvider,
  message,
  Icon,
  Popconfirm
} from "antd";
import locale from "antd/lib/locale-provider/zh_CN";
import "moment/locale/zh-cn";
import {
  handleFetchGet,
  handleFetchPatch,
  handleFetchPost
} from "../../../request/request";
import FilterComponent from "../../common/FilterComponent";
import { colorStatus } from "../../../utils/utils";
import { history } from "../../../App";
import api from "../../../fetch/manageApi";
// import excelExport from "js-excel-export";
import ExportJsonExcel from "js-export-excel";
// 选择框内容
const selectArr = [
  {
    id: "project_id",
    name: "项目编号"
  },
  {
    id: "contract_id",
    name: "合同编号"
  },
  {
    id: "iproject_id",
    name: "开题单号"
  },
  {
    id: "product_class",
    name: "产品类别"
  },
  {
    id: "project_user",
    name: "用户名"
  },
  {
    id: "email",
    name: "邮箱"
  },
  {
    id: "tech_support",
    name: "技术支持"
  },
  {
    id: "operator",
    name: "运营审核人"
  },
  {
    id: "check_state",
    name: "审核状态"
  },
  {
    id: "release_state",
    name: "释放状态"
  }
];
// 表格头部
const columns = [
  {
    title: "项目编号",
    dataIndex: "project_id",
    fixed: "left",
    sorter: true
  },
  {
    title: "合同编号",
    dataIndex: "contract_id",
    sorter: true
  },
  {
    title: "开题单号",
    dataIndex: "iproject_id",
    sorter: true
  },
  {
    title: "产品类型",
    dataIndex: "product_class",
    sorter: true
  },
  {
    title: "项目名称",
    dataIndex: "project_name"
  },
  {
    title: "用户名",
    dataIndex: "project_user",
    sorter: true
  },
  {
    title: "邮箱",
    dataIndex: "email",
    sorter: true
  },
  {
    title: "技术支持",
    dataIndex: "tech_support",
    sorter: true
  },
  {
    title: "创建时间",
    dataIndex: "create_time",
    sorter: true
  },
  {
    title: "释放时间",
    dataIndex: "release_time",
    sorter: true
  },
  {
    title: "释放目录",
    dataIndex: "release_dir"
  },
  {
    title: "运营审核人",
    dataIndex: "operator",
    sorter: true
  },
  {
    title: "审核状态",
    dataIndex: "check_state",
    sorter: true
  },
  {
    title: "释放状态",
    dataIndex: "release_state",
    sorter: true
  },
  {
    title: "运营备注",
    dataIndex: "operation_note"
  },
  {
    title: "技术备注",
    dataIndex: "technical_note"
  },
  {
    title: "操作",
    dataIndex: "operate",
    fixed: "right"
  }
];
// 导出头部
const exportHeader = [
  [
    {
      text: "项目编号"
    },
    {
      text: "合同编号"
    },
    {
      text: "开题单号"
    },
    {
      text: "产品类型"
    },
    {
      text: "项目名称"
    },
    {
      text: "用户名"
    },
    {
      text: "邮箱"
    },
    {
      text: "技术支持"
    },
    {
      text: "创建时间"
    },
    {
      text: "释放时间"
    },
    {
      text: "释放目录"
    },
    {
      text: "运营审核人"
    },
    {
      text: "审核状态"
    },
    {
      text: "释放状态"
    },
    {
      text: "运营备注"
    },
    {
      text: "技术备注"
    }
  ]
];
// check列表
const plainOptions = [
  "项目编号",
  "合同编号",
  "开题单号",
  "产品类型",
  "项目名称",
  "用户名",
  "邮箱",
  "技术支持",
  "创建时间",
  "释放时间",
  "释放目录",
  "运营审核人",
  "审核状态",
  "释放状态",
  "运营备注",
  "技术备注"
];

// 导出数据转换
// const transformExcel = params => {
//   if (!params) return;
//   let arr = [...JSON.parse(JSON.stringify(exportHeader))];
//   params.length &&
//     params.forEach((item, index) => {
//       arr.push([
//         {
//           text: item.project_id
//         },
//         {
//           text: item.contract_id
//         },
//         {
//           text: item.iproject_id
//         },
//         {
//           text: item.product_class
//         },
//         {
//           text: item.project_name
//         },
//         {
//           text: item.project_user
//         },
//         {
//           text: item.email
//         },
//         {
//           text: item.tech_support
//         },
//         {
//           text: item.project_createtime
//         },
//         {
//           text: item.release_time
//         },
//         {
//           text: item.release_dir
//         },
//         {
//           text: item.operator
//         },
//         {
//           text: item.check_state
//         },
//         {
//           text: item.release_state
//         },
//         {
//           text: item.operator_note
//         },
//         {
//           text: item.tech_note
//         }
//       ]);
//     });
//   return arr;
// };
const transformExcel = params => {
  if (!params || (params && !params.length)) return;
  let option = {};
  let date = new Date();
  let year = date.getFullYear();
  let month = date.getMonth() + 1;
  let day = date.getDate();
  let hour = date.getHours();
  let minute = date.getMinutes();
  let second = date.getSeconds();
  option.fileName = `项目信息表_${year}-${month}-${day}  ${hour}：${minute}：${second}`;
  option.datas = [
    {
      sheetData: [...params],
      sheetName: "sheet",
      sheetFilter: [
        "project_id",
        "contract_id",
        "iproject_id",
        "product_class",
        "project_name",
        "project_user",
        "email",
        "tech_support",
        "project_createtime",
        "release_time",
        "release_dir",
        "operator",
        "check_state",
        "release_state",
        "operator_note",
        "tech_note"
      ],
      sheetHeader: [...plainOptions]
    }
  ];

  let toExcel = new ExportJsonExcel(option); //new
  toExcel.saveExcel(); //保存
};
export default class OperateMange extends Component {
  constructor(props) {
    super(props);
    this.state = {
      selectedRowKeys: [], //keys
      pageSize: 10, //每页10
      page: 1, //第几页
      total: 0, //总数
      checked: false, //删除
      loading: false, //加载
      data: [], //表格数据
      copyData: [],
      nodata: false, //无数据状态
      columns: [...JSON.parse(JSON.stringify(columns))],
      exportSelect: [],
      checkAll: false,
      indeterminate: false,
      checkedList: [],
      fields: "",
      content: "",
      range: [],
      page: 1,
      page_size: 10,
      order_regulation: "",
      order_fileds: "",
      searchStart: false
    };
  }

  componentDidMount() {
    this.operatorList({
      page: 1,
      page_size: 10,
      searchStart: false
    });
  }

  dataFn = data => {
    let arr = [];
    data.length &&
      data.forEach((item, index) => {
        arr.push({
          key: item.project_id,
          project_id: item.project_id,
          contract_id: item.contract_id,
          iproject_id: item.iproject_id,
          product_class: item.product_class,
          project_name: item.project_name,
          project_user: item.project_user,
          email: item.email,
          tech_support: item.tech_support,
          create_time: item.project_createtime,
          release_time: item.release_time ? item.release_time : "--",
          release_dir: item.release_dir ? item.release_dir : "--",
          operator: item.operator ? item.operator : "--",
          release_state: item.release_state,
          check_state: (
            <span className={`${colorStatus(item.check_state).class}`}>
              <Icon
                type={colorStatus(item.check_state).icon}
                style={{ marginRight: 2 }}
              />
              {item.check_state}
            </span>
          ),
          release_state: (
            <span className={`${colorStatus(item.release_state).class}`}>
              {item.release_state}
            </span>
          ),
          operation_note: item.operator_note ? item.operator_note : "--",
          technical_note: item.tech_note ? item.tech_note : "--",
          operate: (
            <span>
              <a className="editor" onClick={() => this.editor(item)}>
                编辑
              </a>
              <span className="vertical">|</span>
              <Popconfirm
                placement="top"
                title="确定要释放吗？"
                okText="确定"
                cancelText="取消"
                disabled={
                  item.check_state === "通过" &&
                  (item.release_state === "待释放" ||
                    item.release_state === "释放失败")
                    ? false
                    : true
                }
                onConfirm={() => {
                  this.release({
                    project_id: item.project_id,
                    username: item.project_user
                  });
                }}
              >
                <a
                  className={`${
                    item.check_state === "通过" &&
                    (item.release_state === "待释放" ||
                      item.release_state === "释放失败")
                      ? "release-active"
                      : "release"
                  }`}
                >
                  释放
                </a>
              </Popconfirm>
            </span>
          )
        });
      });
    this.setState({
      data: arr,
      copyData: arr,
      checked: false,
      loading: false,
      selectedRowKeys: []
    });
  };

  // 导出全部
  exportAll = () => {
    this.operatorList({
      page: 1,
      type: "excel",
      range: this.state.range,
      fields: this.state.fields,
      content: this.state.content,
      page_size: this.state.total,
      searchStart: this.state.searchStart
    });
  };

  // 选择导出
  exportSelect = () => {
    if (!this.state.checked) return;
    let arr = [...JSON.parse(JSON.stringify(this.state.exportSelect))];
    arr = arr.filter(
      (item, index) =>
        this.state.selectedRowKeys.indexOf(item.project_id) !== -1
    );
    transformExcel(arr);
  };

  // 全选checkbox
  onCheckAllChange = e => {
    this.setState({
      indeterminate: false,
      checkAll: e.target.checked,
      checkedList: e.target.checked ? plainOptions : [],
      columns: e.target.checked
        ? [...JSON.parse(JSON.stringify(columns))]
        : [
            {
              title: "操作",
              dataIndex: "operate",
              fixed: "right"
            }
          ],
      data: e.target.checked ? this.state.copyData : []
    });
  };

  // 单个选择checkBox
  everyChange = checkedList => {
    let arr = [];
    arr = columns.filter(
      (item, index) => checkedList.indexOf(item.title) !== -1
    );
    arr.push({
      title: "操作",
      dataIndex: "operate",
      fixed: "right"
    });
    this.setState({
      columns: checkedList.length
        ? arr
        : [
            {
              title: "操作",
              dataIndex: "operate",
              fixed: "right"
            }
          ],
      data: checkedList.length ? this.state.copyData : [],
      checkedList: checkedList,
      checkAll: checkedList.length === plainOptions.length,
      indeterminate:
        !!checkedList.length && checkedList.length < plainOptions.length
    });
  };

  // 选择select
  selectChange = value => {
    // console.log(`selected ${value}`);
    this.setState({
      fields: value
    });
  };

  // 搜索按钮
  inputSearch = () => {
    if (this.state.range[0] && this.state.fields && this.state.content) {
      this.operatorList({
        order_regulation: this.state.order_regulation,
        order_fileds: this.state.order_fileds,
        range: this.state.range,
        fields: this.state.fields,
        content: this.state.content,
        page: 1,
        type: "search",
        page_size: 10,
        searchStart: true
      });
      this.setState({
        page: 1,
        page_size: 10,
        searchStart: true
      });
    }
  };

  // 搜索
  searchChange = e => {
    this.setState({
      content: e.target.value.replace(/\s/g, "")
    });
  };

  // 时间选择
  rangeChange = (dates, dateStrings) => {
    // console.log(dateStrings);
    let obj = {
      range: dateStrings,
      order_fileds: this.state.order_fileds,
      order_regulation: this.state.order_regulation,
      searchStart: dateStrings[0] && !(this.state.fields && this.state.content)
    };
    if (!dateStrings[0] || obj.searchStart) {
      obj.page = 1;
      obj.type = "search";
      obj.page_size = 10;
      this.operatorList(obj);
    }
    this.setState({
      ...obj
    });
  };
  // 获取项目
  operatorList = obj => {
    let {
      type,
      range,
      fields,
      content,
      page,
      page_size,
      order_regulation,
      order_fileds,
      searchStart
    } = obj;
    let query = "";
    this.setState({
      loading: type === "excel" ? false : true
    });
    if (searchStart && range && obj.range[0]) {
      query += `start_time=${range[0]}&end_time=${range[1]}&`;
    }
    if (searchStart && range && range[0] && fields && content) {
      query += `fields=${fields}&content=${content}&`;
    }
    if (page) {
      query += `page=${page}&page_size=${page_size}`;
    }
    if (order_regulation) {
      query += `&order_regulation=${order_regulation}&order_fileds=${order_fileds}`;
    }
    handleFetchGet(`${api.op_search}?${query}`)
      .then(res => {
        if (type === "excel") {
          if (res.data && res.data.results && res.data.results.length) {
            transformExcel(res.data.results);
          } else {
            message.error("暂无数据！");
          }
        } else {
          this.setState({
            checkedList: res.data.results.length ? [...plainOptions] : [],
            checkAll: res.data.results.length ? true : false,
            total: res.data.count,
            exportSelect: res.data.results
          });
          this.props.operateFn(res.data.count || type === "search" ? 2 : 1);
          this.dataFn(res.data.results);
        }
      })
      .catch(err => {});
  };

  // 排序和分页
  operateChange = (pagination, filters, sorter) => {
    // console.log(sorter);
    // console.log(pagination);
    let obj = {
      page: pagination.current,
      page_size: pagination.pageSize,
      order_regulation: sorter.order
        ? sorter.order === "ascend"
          ? "asc"
          : "desc"
        : "",
      order_fileds: sorter.field ? sorter.field : ""
    };
    this.setState({
      ...obj,
      columns: [...JSON.parse(JSON.stringify(columns))]
    });
    this.operatorList({
      ...obj,
      type: "search",
      fields: this.state.fields,
      content: this.state.content,
      range: this.state.range,
      searchStart: this.state.searchStart
    });
  };

  // 编辑
  editor = params => {
    history.push({
      pathname: "/backend/itemWrap/newproject",
      state: {
        ...params,
        type: "editor",
        bread: ["项目中心", "项目管理", "编辑项目"]
      }
    });
  };

  // 释放
  release = obj => {
    handleFetchPost(api.release, {
      ...obj
    })
      .then(res => {
        if (res.data.code === 2000) {
          this.operatorList({
            type: "search",
            page: this.state.page,
            range: this.state.range,
            fields: this.state.fields,
            content: this.state.content,
            page_size: this.state.page_size,
            searchStart: this.state.searchStart,
            order_fileds: this.state.order_fileds,
            order_regulation: this.state.order_regulation
          });
        } else {
          message.error(res.data.message);
        }
      })
      .catch(err => {});
  };

  // selectedRowKeys
  onSelectChange = (selectedRowKeys, selectedRows) => {
    this.setState({
      selectedRowKeys: selectedRowKeys,
      checked: selectedRowKeys.length ? true : false
    });
  };

  // 选中checkbox
  checkedFn = e => {
    this.setState({
      checked: e.target.checked,
      selectedRowKeys: e.target.checked
        ? this.state.data.map(item => {
            if (item.release_state !== "释放中") {
              return item.key;
            }
          })
        : []
    });
  };

  // 删除项目
  delete = () => {
    if (!this.state.selectedRowKeys.length) return;
    this.setState({
      loading: true
    });
    handleFetchPatch(api.delpro, {
      pro_list: this.state.selectedRowKeys
    })
      .then(res => {
        if (res.data.code === 2000) {
          // this.setState({
          //   columns: [...JSON.parse(JSON.stringify(columns))]
          // });
          this.operatorList({
            type: "search",
            page: this.state.page,
            range: this.state.range,
            fields: this.state.fields,
            content: this.state.content,
            page_size: this.state.page_size,
            searchStart: this.state.searchStart,
            order_fileds: this.state.order_fileds,
            order_regulation: this.state.order_regulation
          });
        } else {
          this.setState({
            loading: false
          });
          message.error("删除失败！");
        }
      })
      .catch(err => {});
  };

  render() {
    // 设置rowSelection
    const rowSelection = {
      onChange: this.onSelectChange,
      getCheckboxProps: record => ({
        disabled: record.release_state === "释放中",
        release_state: record.release_state
      }),
      selectedRowKeys: this.state.selectedRowKeys
    };
    return (
      <Fragment>
        <div
          className="content"
          style={{
            position: "absolute",
            width: "100%",
            height: "auto",
            marginBottom: 30
          }}
        >
          <div className="operate">
            <div
              className="operatep-item1 linear-gradient-btn-hover"
              onClick={() =>
                history.push({
                  pathname: "/backend/itemWrap/newproject",
                  state: {
                    type: "new",
                    bread: ["项目中心", "项目管理", "新建项目"]
                  }
                })
              }
            >
              添加项目
            </div>
            <FilterComponent
              {...{
                exportAll: this.exportAll,
                plainOptions: plainOptions,
                indeterminate: this.state.indeterminate,
                onCheckAllChange: this.onCheckAllChange,
                checkAll: this.state.checkAll,
                checkedList: this.state.checkedList,
                everyChange: this.everyChange,
                selectArr: selectArr,
                selectChange: this.selectChange,
                inputSearch: this.inputSearch,
                searchChange: this.searchChange,
                rangeChange: this.rangeChange,
                search: this.state.content,
                range: this.state.range,
                select: this.state.fields,
                columnsCheckbox: true
              }}
            />
          </div>

          <ConfigProvider locale={locale}>
            <Table
              scroll={{ x: "100%" }}
              rowSelection={rowSelection}
              columns={this.state.columns}
              dataSource={this.state.data}
              loading={this.state.loading}
              onChange={this.operateChange}
              pagination={{
                current: this.state.page,
                total: this.state.total,
                // showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) => {
                  return (
                    "共有 " +
                    total +
                    " 条，每页 " +
                    this.state.page_size +
                    " 条"
                  );
                }
              }}
              style={{
                paddingLeft: 30,
                paddingRight: 30,
                background: "#fff"
              }}
              className="manage-table"
              // className={`${this.state.data.length ? " show" : " hide"}`}
            />
          </ConfigProvider>
          <div
            style={{ paddingLeft: 27 }}
            className={`delete${
              this.state.data.length ? " show-flex" : " hide"
            }`}
          >
            <Checkbox
              className="delete-item1"
              indeterminate={
                this.state.data.length !== this.state.selectedRowKeys.length &&
                this.state.selectedRowKeys.length !== 0
              }
              checked={
                this.state.data.length === this.state.selectedRowKeys.length
              }
              onChange={this.checkedFn}
            />
            <Popconfirm
              title="确定要删除吗？"
              cancelText="取消"
              okText="确定"
              onConfirm={this.delete}
              disabled={this.state.checked ? false : true}
            >
              <div
                className={`delete-item2${
                  this.state.checked
                    ? " delete-item2--acitve"
                    : " delete-item2--gray"
                }`}
                // onClick={this.delete}
              >
                删除
              </div>
            </Popconfirm>
            <div
              className={`delete-item2${
                this.state.checked
                  ? " delete-item2--acitve"
                  : " delete-item2--gray"
              }`}
              onClick={this.exportSelect}
            >
              选择导出
            </div>
          </div>
        </div>
      </Fragment>
    );
  }
}
