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
} from "../../request/request";
import FilterComponent from "../common/FilterComponent";
import { colorStatus } from "../../utils/utils";
import { history } from "../../App";
import api from "../../fetch/manageApi";
// import excelExport from "js-excel-export";
import ExportJsonExcel from "js-export-excel";
import BreadcrumbOwn from "../common/BreadcrumbOwn";
import "../../style/itemWrapCommon";
import "../../style/analyseProject";
const bread = ["项目管理", "云分析"];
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
    name: "云平台用户名"
  },
  {
    id: "email",
    name: "用户邮箱"
  },
  // {
  //   id: "sales_mail",
  //   name: "销售邮箱"
  // },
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
    width: 260,
    sorter: true
  },
  {
    title: "合同编号",
    dataIndex: "contract_id",
    width: 170,
    sorter: true
  },
  {
    title: "开题单号",
    dataIndex: "iproject_id",
    width: 170,
    sorter: true
  },
  {
    title: "产品类型",
    width: 240,
    dataIndex: "product_class",
    sorter: true
  },
  {
    title: "项目名称",
    width: 200,
    dataIndex: "project_name"
  },
  {
    width: 150,
    title: "平台用户名",
    dataIndex: "project_user",
    sorter: true
  },
  {
    width: 150,
    title: "客户姓名",
    dataIndex: "full_name"
  },
  {
    width: 200,
    title: "客户单位",
    dataIndex: "user_company"
  },
  {
    width: 200,
    title: "用户邮箱",
    dataIndex: "email",
    sorter: true
  },
  {
    width: 200,
    title: "销售邮箱",
    dataIndex: "sales_mail",
    sorter: true
  },
  {
    width: 150,
    title: "技术支持",
    dataIndex: "tech_support",
    sorter: true
  },
  {
    width: 180,
    title: "创建时间",
    dataIndex: "create_time",
    sorter: true
  },
  {
    width: 180,
    title: "释放时间",
    dataIndex: "release_time",
    sorter: true
  },
  // {
  //   title: "释放目录",
  //   dataIndex: "release_dir"
  // },
  {
    width: 150,
    title: "运营审核人",
    dataIndex: "operator",
    sorter: true
  },
  {
    width: 120,
    title: "审核状态",
    dataIndex: "check_state",
    sorter: true
  },
  {
    width: 120,
    title: "释放状态",
    dataIndex: "release_state",
    sorter: true
  },
  {
    width: 200,
    title: "运营备注",
    dataIndex: "operation_note"
  },
  {
    width: 200,
    title: "技术备注",
    dataIndex: "technical_note"
  },
  {
    width: 94,
    title: "操作",
    dataIndex: "operate",
    fixed: "right"
  }
];

// check列表
const plainOptions = [
  "项目编号",
  "合同编号",
  "开题单号",
  "产品类型",
  "项目名称",
  "用户名",
  "用户邮箱",
  "销售邮箱",
  "技术支持",
  "创建时间",
  "释放时间",
  // "释放目录",
  "运营审核人",
  "审核状态",
  "释放状态",
  "运营备注",
  "技术备注"
];

// 导出数据转换
const transformExcel = params => {
  if (!params || (params && !params.length)) return;
  let option = {};
  let date = new Date();
  let year = date.getFullYear();
  let month = date.getMonth() + 1;
  let day = date.getDate();
  option.fileName = `项目信息表_${year}-${month}-${day}`;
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
        // "release_dir",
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
      fields: "iproject_id",
      content: "",
      range: [],
      page: 1,
      page_size: 10,
      order_regulation: "",
      order_fileds: "",
      searchBtn: false,
      tableHeight: 300
    };
    this.timer = null;
  }

  componentDidMount() {
    this.operatorList({
      page: 1,
      page_size: 10
    });
    this.setState({
      tableHeight: window.screen.height - 490
    });
  }
  componentWillUnmount() {
    clearTimeout(this.timer);
  }

  dataFn = data => {
    let arr = [];
    let isSupply = false;
    data.length &&
      data.forEach((item, index) => {
        if (item.is_supply) {
          isSupply = true;
        }
        arr.push({
          key: item.project_id,
          project_id: (
            <span style={{ display: "flex", alignItems: "center" }}>
              {item.project_id}
              <img
                className={`${item.is_supply ? "" : " hide"}`}
                src={require("./../../image/svgFile/replenish.svg")}
                style={{ width: 40, marginLeft: 5 }}
              />
            </span>
          ),
          contract_id: item.contract_id,
          iproject_id: item.iproject_id,
          product_class: item.product_class,
          project_name: item.project_name,
          project_user: item.project_user,
          email: item.email,
          full_name: (
            <span style={{ wordBreak: "break-all" }}>
              {item.full_name || "--"}
            </span>
          ),
          user_company: (
            <span style={{ wordBreak: "break-all" }}>
              {item.user_company || "--"}
            </span>
          ),
          sales_mail: (
            <span style={{ wordBreak: "break-all" }}>
              {item.sales_mail || "--"}
            </span>
          ),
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
                  item.full_name &&
                  item.user_company &&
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
                  onClick={() => {
                    if (
                      item.check_state === "通过" &&
                      (item.release_state === "待释放" ||
                        item.release_state === "释放失败") &&
                      (!item.full_name || !item.user_company)
                    ) {
                      message.warning("请先补充客户姓名和客户单位！");
                    }
                  }}
                >
                  释放
                </a>
              </Popconfirm>
            </span>
          )
        });
      });
    let columns = JSON.parse(JSON.stringify(this.state.columns));
    columns[0].width = isSupply ? 260 : 210;
    this.setState({
      columns,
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
      content: this.state.content,
      page_size: this.state.total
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
    this.operatorList({
      order_regulation: this.state.order_regulation,
      order_fileds: this.state.order_fileds,
      range: this.state.range,
      // range: this.state.content
      //   ? this.state.range.length && this.state.range[0].length
      //     ? this.state.range
      //     : ["2020-05-01", "2020-06-01"]
      //   : this.state.range,
      content: this.state.content,
      type: "search",
      page: this.state.page,
      page_size: this.state.page_size
    });
    this.setState({
      searchBtn: true
    });
  };

  // 搜索
  searchChange = e => {
    let value = e.target.value.replace(/\s/g, "");
    this.setState({
      update: true,
      content: value,
      searchBtn: false
    });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);
      if (this.state.update && !value.length) {
        this.operatorList({
          page: 1,
          page_size: 10,
          range: this.state.range
        });
        this.setState({
          page: 1,
          page_size: 10,
          searchBtn: true
        });
      }
      this.setState({
        update: false
      });
    }, 1000);
  };

  // 时间选择
  rangeChange = (dates, dateStrings) => {
    let searchBtn = false;
    if (!dateStrings[0]) {
      this.operatorList({
        page: this.state.page,
        page_size: this.state.page_size,
        content: this.state.content
      });
      searchBtn = true;
    }
    this.setState({
      range: dateStrings,
      searchBtn
    });
  };
  // 获取项目
  operatorList = obj => {
    let {
      type,
      range,
      content,
      page,
      page_size,
      order_regulation,
      order_fileds
    } = obj;
    let query = "";
    this.setState({
      loading: type === "excel" ? false : true
    });
    if (page) {
      query += `page=${page}&page_size=${page_size}`;
    }
    if (range && range[0]) {
      query += `&start_time=${range[0]}&end_time=${range[1]}`;
    }
    if (content) {
      query += `&content=${content}&fields=${this.state.fields}`;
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
          // this.props.operateFn(res.data.count || type === "search" ? 2 : 1);
          this.dataFn(res.data.results);
        }
      })
      .catch(err => {
        this.setState({
          loading: false
        });
      });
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
    let params = this.state.searchBtn
      ? {
          content: this.state.content,
          range: this.state.range
          // range: this.state.content
          //   ? this.state.range.length && this.state.range[0].length
          //     ? this.state.range
          //     : ["2020-05-01", "2020-06-01"]
          //   : this.state.range
        }
      : {};
    this.operatorList({
      ...obj,
      ...params,
      type: "search"
    });
  };

  // 编辑
  editor = params => {
    history.push({
      pathname: "/project/projectManage/newProject",
      state: {
        ...params,
        type: "editor",
        bread: ["项目管理", "云分析", "编辑项目"]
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
          let params = this.state.searchBtn
            ? {
                range: this.state.range,
                // range: this.state.content
                //   ? this.state.range.length && this.state.range[0].length
                //     ? this.state.range
                //     : ["2020-05-01", "2020-06-01"]
                //   : this.state.range,
                content: this.state.content,
                order_fileds: this.state.order_fileds,
                order_regulation: this.state.order_regulation
              }
            : {};
          this.operatorList({
            ...params,
            type: "search",
            page: this.state.page,
            page_size: this.state.page_size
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
          let obj = this.state.searchBtn
            ? {
                range: this.state.range,
                // range: this.state.content
                //   ? this.state.range.length && this.state.range[0].length
                //     ? this.state.range
                //     : ["2020-05-01", "2020-06-01"]
                //   : this.state.range,
                content: this.state.content,
                order_fileds: this.state.order_fileds,
                order_regulation: this.state.order_regulation
              }
            : {};
          this.operatorList({
            ...obj,
            type: "search",
            page: this.state.page,
            page_size: this.state.page_size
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
    let { tableHeight } = this.state;
    return (
      <div className="analyse-project item-wrap-common" style={{ padding: 0 }}>
        <div
          style={{
            margin: "0 30px",
            padding: "15px 0",
            borderBottom: "1px solid rgba(0, 0, 0, 0.1)"
          }}
        >
          <BreadcrumbOwn breadcrumb={bread} />
        </div>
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
            <div
              className="operate"
              style={{
                paddingLeft: 28
              }}
            >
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
              <div
                className="operatep-item1 linear-gradient-btn-hover"
                onClick={() =>
                  history.push({
                    pathname: "/project/projectManage/newProject",
                    state: {
                      type: "new",
                      bread: ["项目管理", "云分析", "新建项目"]
                    }
                  })
                }
              >
                添加项目
              </div>
            </div>

            <ConfigProvider locale={locale}>
              <Table
                scroll={{ x: 2734, y: tableHeight }}
                rowSelection={rowSelection}
                columns={this.state.columns}
                dataSource={this.state.data}
                loading={this.state.loading}
                onChange={this.operateChange}
                pagination={{
                  current: this.state.page,
                  total: this.state.total,
                  showSizeChanger: true,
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
                className="manage-table manage-table-operate"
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
                  this.state.data.length !==
                    this.state.selectedRowKeys.length &&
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
      </div>
    );
  }
}
