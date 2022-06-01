import React, { Component, Fragment } from "react";
import {
  Input,
  Table,
  Checkbox,
  ConfigProvider,
  message,
  Popconfirm,
  Icon,
  Modal,
  Tooltip
} from "antd";
import locale from "antd/lib/locale-provider/zh_CN";
import "moment/locale/zh-cn";
import ShareProject from "../common/ShareProject";
import ExportJsonExcel from "js-export-excel";
import FilterComponent from "../common/FilterComponent";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import EditProjectName from "../common/EditProjectName";
import {
  handleFetchGet,
  handleFetchPatch,
  handleFetchPostJson
} from "../../request/request";
// import { userLenRe, reD } from "../../utils/utils";
import { history } from "../../App";
import api from "../../fetch/fetch";
import "../../style/itemWrapCommon";
import "../../style/analyseProject";
const shareStatus = {
  success: "分享成功",
  fail: "分享失败",
  sharing: "分享中"
};

const contractId = ["TRDEMO20200", "MbDEMO20200", 'BSDEMO20220'];

const shareColor = {
  分享成功: "success-color",
  分享失败: "fail-color",
  分享中: "ongoing"
};
const paramsObj = {
  ordinary: {
    data: "data",
    total: "total",
    order: "order",
    field: "field",
    fields: "fields",
    page: "page",
    content: "content",
    range: "range",
    checked: "checked",
    loading: "loading",
    pageSize: "pageSize",
    searchStart: "searchStart",
    selectedRowKeys: "selectedRowKeys",
    // api: api.analysis_project,
    apiSearch: api.com_search
  },
  internal: {
    data: "dataIn",
    total: "totalIn",
    order: "orderIn",
    field: "fieldIn",
    fields: "fieldsIn",
    page: "pageIn",
    content: "contentIn",
    range: "rangeIn",
    checked: "checkedIn",
    loading: "loadingIn",
    pageSize: "pageSizeIn",
    searchStart: "searchStartIn",
    selectedRowKeys: "selectedRowKeysIn",
    // api: api.inner_analysis_project,
    apiSearch: api.inner_search
  },
  common: {
    checked: "checkedShare",
    data: "shareData",
    selectedRowKeys: "selectedRowKeysShare"
  }
};
// 状态
const status = state => {
  let result;
  if (state === "待运行") {
    result = {
      class: "waiting",
      alias: "waiting"
    };
  } else if (state === "失败") {
    result = {
      class: "fail-color",
      alias: "failed"
    };
  } else if (state === "运行中") {
    result = {
      class: "ongoing",
      alias: "ongoing"
    };
  } else if (state === "完成") {
    result = {
      class: "",
      alias: "successed"
    };
  }
  return result;
};
// 普通用户
const columns = [
  {
    title: "项目编号",
    dataIndex: "analysis_project_id",
    sorter: true
  },
  {
    title: "项目名称",
    dataIndex: "analysis_project_name",
    sorter: true
  },
  {
    title: "应用名称",
    dataIndex: "analysis_project_class",
    sorter: true
  },
  {
    title: "描述信息",
    dataIndex: "analysis_project_description"
  },
  {
    title: "创建时间",
    dataIndex: "analysis_project_createtime",
    sorter: true
  },
  // {
  //   title: "结束时间",
  //   dataIndex: "analysis_project_endtime",
  //   sorter: true
  // },
  {
    title: "状态",
    dataIndex: "analysis_project_state",
    sorter: true
  },
  {
    title: "操作",
    dataIndex: "operate"
  }
];

// 内容用户
const columnsIn = [
  {
    title: "项目编号",
    dataIndex: "analysis_project_id",
    sorter: true
  },
  {
    title: "项目名称",
    dataIndex: "analysis_project_name",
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
    title: "所属类别",
    dataIndex: "analysis_project_class",
    sorter: true
  },
  {
    title: "创建时间",
    dataIndex: "analysis_project_createtime",
    sorter: true
  },
  // {
  //   title: "结束时间",
  //   dataIndex: "analysis_project_endtime",
  //   sorter: true
  // },
  {
    title: "状态",
    dataIndex: "analysis_project_state",
    sorter: true
  },
  {
    title: "操作",
    dataIndex: "operate"
  }
];
// 选择框内容
const selectArr = [
  {
    id: "analysis_project_id",
    name: "项目编号"
  },
  {
    id: "analysis_project_name",
    name: "项目名称"
  },
  {
    id: "analysis_project_class",
    name: "应用名称"
  },
  {
    id: "analysis_project_state",
    name: "状态"
  }
];
// 选择框内容内部
const selectArrIn = [
  {
    id: "analysis_project_id",
    name: "项目编号"
  },
  {
    id: "analysis_project_name",
    name: "项目名称"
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
    id: "analysis_project_class",
    name: "所属类别"
  },
  {
    id: "analysis_project_state",
    name: "状态"
  }
];
// 表格头列表
const sheetHeader = [
  "项目编号",
  "项目名称",
  "应用名称",
  "描述信息",
  "创建时间",
  "结束时间",
  "状态"
];
// 表格头列表
const sheetFilter = [
  "analysis_project_id",
  "analysis_project_name",
  "analysis_apply_name",
  "analysis_project_description",
  "analysis_project_createtime",
  "analysis_project_endtime",
  "analysis_project_state"
];

// 表格头内部
const sheetHeaderIn = [
  "项目编号",
  "项目名称",
  "合同编号",
  "开题单号",
  "所属类别类型",
  "创建时间",
  "结束时间",
  "状态"
];
// 表格头内部
const sheetFilterIn = [
  "analysis_project_id",
  "analysis_project_name",
  "contract_id",
  "iproject_id",
  "analysis_apply_name",
  "analysis_project_createtime",
  "analysis_project_endtime",
  "analysis_project_state"
];
const transformExcel = (params, filter, header) => {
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
      sheetFilter: [...filter],
      sheetHeader: [...header]
    }
  ];

  let toExcel = new ExportJsonExcel(option); //new
  toExcel.saveExcel(); //保存
};
const DelAllComponent = props => {
  let arr = [];
  if (props.type === "common") {
    arr = props.data.filter(
      (item, index) => item.shareState !== shareStatus.sharing
    );
  }
  return (
    <div className={`delete${props.data.length ? " show-flex" : " hide"}`}>
      <Checkbox
        className="delete-item1"
        indeterminate={
          arr.length !== props.selectedRowKeys.length &&
          props.selectedRowKeys.length !== 0
        }
        disabled={
          !props.data.length || (props.data.length && !arr.length)
            ? true
            : false
        }
        checked={
          arr.length !== props.selectedRowKeys.length ||
          !props.selectedRowKeys.length
            ? false
            : true
        }
        onChange={e => props.checkedFn(e, props.type)}
      />
      <Popconfirm
        title="确定删除吗"
        okText="确定"
        cancelText="取消"
        onConfirm={() => props.delete(props.type)}
        disabled={props.checked ? false : true}
      >
        <div
          className={`delete-item2${
            props.checked ? " delete-item2--acitve" : " delete-item2--gray"
          }`}
          // onClick={() => props.delete(props.type)}
        >
          删除
        </div>
      </Popconfirm>
    </div>
  );
};
// 整体表格封装
const TableComponent = props => {
  return (
    <Fragment>
      <ConfigProvider locale={locale}>
        <Table
          scroll={{ x: "100%" }}
          rowSelection={props.rowSelection}
          columns={props.columns}
          dataSource={props.data}
          loading={props.loading}
          onChange={(pagination, filters, sorter) =>
            props.handleTableChange(pagination, filters, sorter, props.type)
          }
          pagination={{
            total: props.total,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => {
              return "共有 " + total + " 条，每页 " + range[1] + " 条";
            }
          }}
          // className={`${this.state.data.length ? " show" : " hide"}`}
        />
      </ConfigProvider>
      <div className={`delete${props.data.length ? " show-flex" : " hide"}`}>
        <Checkbox
          className="delete-item1"
          indeterminate={
            props.data.length !== props.selectedRowKeys.length &&
            props.selectedRowKeys.length !== 0
          }
          checked={props.data.length === props.selectedRowKeys.length}
          onChange={e => props.checkedFn(e, props.type)}
        />
        <Popconfirm
          title="确定删除吗"
          okText="确定"
          cancelText="取消"
          onConfirm={() => props.delete(props.type)}
          disabled={props.checked ? false : true}
        >
          <div
            className={`delete-item2${
              props.checked ? " delete-item2--acitve" : " delete-item2--gray"
            }`}
            // onClick={() => props.delete(props.type)}
          >
            删除
          </div>
        </Popconfirm>
      </div>
    </Fragment>
  );
};

const shareColumns = [
  {
    title: "项目编号",
    dataIndex: "analysis_project_id"
  },
  {
    title: "项目名称",
    dataIndex: "analysis_project_name"
  },
  {
    title: "项目产品名称",
    dataIndex: "analysis_apply_name"
  },
  {
    title: "分享人",
    dataIndex: "username"
  },
  {
    title: "合同号",
    dataIndex: "contract_id"
  },
  {
    title: "开提单号",
    dataIndex: "iproject_id"
  },
  {
    title: "分享状态",
    dataIndex: "share_state"
  },
  {
    title: "分享时间",
    dataIndex: "share_time"
  }
  // {
  //   title: "操作",
  //   dataIndex: "operate"
  // }
];
export default class AnalyseProject extends Component {
  constructor(props) {
    super(props);
    // let {
    //   page,
    //   page_size,
    //   order_regulation,
    //   order_fileds,
    //   searchStart,
    //   type,
    //   download
    // } = params;
    this.state = {
      tab: 1,
      selectedRowKeys: [], //keys
      selectedRowKeysIn: [],
      pageSize: 10, //每页10
      pageSizeIn: 10, //每页10
      page: 1, //第几页
      pageIn: 1, //第几页
      total: 0, //总数
      totalIn: 0, //总数
      checked: false, //删除
      checkedIn: false,
      loading: false, //加载
      loadingIn: false, //加载
      data: [], //表格数据
      dataIn: [], //表格数据
      order: "", //排序
      field: "", //哪个字段排序
      orderIn: "", //排序
      fieldIn: "", //哪个字段排序
      fields: "",
      fieldsIn: "",
      range: [],
      rangeIn: [],
      content: "",
      contentIn: "",
      searchStart: false,
      searchStartIn: false,
      modalVisible: false,
      shareUserErr: "",
      project_id: "",
      shareData: [],
      shareLoading: false,
      checkedShare: false,
      selectedRowKeysShare: [],
      nameType: "",
      originName: "",
      name_project_id: "",
      nameVisisble: false
    };
  }

  componentDidMount() {
    // this.plotprojectFn({
    //   type: "ordinary",
    //   page: 1,
    //   page_size: 10,
    //   searchStart: false
    // });
    // if (
    //   localStorage.getItem("role") !== "support" &&
    //   localStorage.getItem("role") !== "operator"
    // ) {
    this.plotprojectFn({
      type: "internal",
      page: 1,
      page_size: 10,
      searchStart: false
    });
    // }

    this.shareList();
  }

  // tab切换
  tab = index => {
    this.setState({
      tab: index
    });
  };

  dataFn = (res, type) => {
    let data = [];
    res.results.forEach((val, index) => {
      data.push({
        key: val.analysis_project_id,
        analysis_project_id: (
          <a
            href={`/project/projectList/detail/${
              val.analysis_project_class.analysis_apply_name ===
              "真核有参转录组分析"
                ? "transcriptome"
                : val.analysis_project_class.analysis_apply_name ===
                  "BSA性状定位分析"
                ? "bsaAnalysis"
                : "inner"
            }/${val.analysis_project_id}`}
            // onClick={() =>
            //   this.rowCell(
            //     val,
            //     index,
            // val.analysis_project_class.analysis_apply_name ===
            //   "真核有参转录组分析"
            //   ? "transcriptome"
            //   : "inner"
            //   )
            // }
            className="plot-project-id"
            style={{ lineHeight: 1 }}
          >
            {val.analysis_project_id}
            {contractId.indexOf(val.contract_id) !== -1 ? (
              <IconFont
                icon="icon-tag"
                style={{ fontSize: 16, marginLeft: 5, color: "#64B1FF" }}
              />
            ) : (
              ""
            )}
          </a>
        ),
        analysis_project_name: (
          <span style={{ display: "flex", alignItems: "center" }}>
            <span
            // style={{
            //   display: "block",
            //   maxWidth: 150,
            //   overflow: "hidden",
            //   textOverflow: "ellipsis"
            // }}
            >
              {val.analysis_project_name}
            </span>
            {type === "internal" ? (
              <Tooltip title="修改名称">
                <Icon
                  type="edit"
                  className="share-alt"
                  onClick={() => this.showName("analysis", val)}
                />
              </Tooltip>
            ) : (
              ""
            )}
          </span>
        ),
        analysis_project_class: val.analysis_project_class.analysis_apply_name,
        analysis_project_description: (
          <span
            style={{
              display: "block",
              maxWidth: 100,
              overflow: "hidden",
              textOverflow: "ellipsis"
            }}
          >
            {val.analysis_project_description
              ? val.analysis_project_description
              : "--"}
          </span>
        ),
        contract_id: val.contract_id,
        iproject_id: val.iproject_id,
        analysis_project_endtime: val.analysis_project_endtime
          ? val.analysis_project_endtime
          : "--",
        analysis_project_state: (
          <span className={`${status(val.analysis_project_state).class}`}>
            {val.analysis_project_state}
          </span>
        ),
        operate: (
          <span
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center"
            }}
          >
            {/* <Tooltip title="分享功能暂未开放！"> */}
            <Icon
              type="share-alt"
              className="share-alt"
              // style={{ cursor: "not-allowed" }}
              onClick={() => this.modalVisibleFn(val)}
            />
            {/* </Tooltip> */}
          </span>
        ),
        analysis_project_createtime: val.analysis_project_createtime
      });
    });
    this.setState({
      [paramsObj[type].data]: data,
      [paramsObj[type].checked]: false,
      [paramsObj[type].loading]: false,
      [paramsObj[type].selectedRowKeys]: [],
      [paramsObj[type].total]: res.count
    });
  };

  showName = (type, obj) => {
    this.setState({
      nameType: type,
      nameVisisble: true,
      originName: obj.analysis_project_name,
      name_project_id: obj.analysis_project_id
    });
  };

  editName = (type, value) => {
    const { tab, nameType, name_project_id } = this.state;
    let selectType = tab ? "internal" : "ordinary";

    if (type === "cancel") {
      this.setState({
        nameVisisble: false
      });
    } else {
      handleFetchPostJson(api.alter_proname, {
        type: nameType,
        new_name: value,
        project_id: name_project_id
      })
        .then(({ data }) => {
          if (data.code === 2000) {
            this.setState({
              nameVisisble: false
            });
            if (nameType === "share") {
              this.shareList();
            } else {
              this.plotprojectFn({
                type: selectType,
                range: this.state[paramsObj[selectType].range],
                fields: this.state[paramsObj[selectType].fields],
                content: this.state[paramsObj[selectType].content],
                page: this.state[paramsObj[selectType].page],
                page_size: this.state[paramsObj[selectType].pageSize],
                order_regulation: this.state[paramsObj[selectType].order],
                order_fileds: this.state[paramsObj[selectType].field],
                searchStart: this.state[paramsObj[selectType].searchStart]
              });
            }
          }
          message.success(data.message);
        })
        .catch(err => {});
    }
  };

  // 导出全部
  exportAll = () => {
    let type = this.state.tab ? "internal" : "ordinary";
    this.plotprojectFn({
      page: 1,
      type: type,
      download: "excel",
      range: this.state[paramsObj[type].range],
      fields: this.state[paramsObj[type].fields],
      content: this.state[paramsObj[type].content],
      page_size: this.state[paramsObj[type].total],
      searchStart: this.state[paramsObj[type].searchStart]
    });
  };

  // 选择select
  selectChange = value => {
    let type = this.state.tab ? "internal" : "ordinary";
    this.setState({
      [paramsObj[type].fields]: value
    });
  };

  // 搜索按钮
  inputSearch = () => {
    let type = this.state.tab ? "internal" : "ordinary";
    let obj = {
      range: this.state[paramsObj[type].range],
      fields: this.state[paramsObj[type].fields],
      content: this.state[paramsObj[type].content],
      order_fileds: this.state[paramsObj[type].field],
      order_regulation: this.state[paramsObj[type].order]
    };
    if (obj.range[0] && obj.fields && obj.content) {
      this.plotprojectFn({
        ...obj,
        page: 1,
        page_size: 10,
        type: type,
        searchStart: true
      });
      this.setState({
        [paramsObj[type].page]: 1,
        [paramsObj[type].pageSize]: 10,
        [paramsObj[type].searchStart]: true
      });
    }
  };

  // 搜索
  searchChange = e => {
    let type = this.state.tab ? "internal" : "ordinary";
    this.setState({
      [paramsObj[type].content]: e.target.value.replace(/\s/g, "")
    });
  };

  // 时间选择
  rangeChange = (dates, dateStrings) => {
    // console.log(dateStrings);
    let type = this.state.tab ? "internal" : "ordinary";
    let obj = {
      type: type,
      page: 1,
      page_size: 10,
      range: dateStrings,
      searchStart:
        dateStrings[0] &&
        !(
          this.state[paramsObj[type].content] &&
          this.state[paramsObj[type].fields]
        )
          ? true
          : false,
      order_fileds: this.state[paramsObj[type].field],
      order_regulation: this.state[paramsObj[type].order]
    };
    let optional = {
      [paramsObj[type].range]: obj.range,
      [paramsObj[type].searchStart]: obj.searchStart
    };
    if (!dateStrings[0] || obj.searchStart) {
      optional[paramsObj[type].page] = 1;
      optional[paramsObj[type].pageSize] = 10;
      this.plotprojectFn(obj);
    }
    // if (
    //   dateStrings[0] &&
    //   this.state[paramsObj[type].content] &&
    //   this.state[paramsObj[type].fields]
    // ) {
    //   optional = {
    //     [paramsObj[type].range]: obj.range,
    //     [paramsObj[type].searchStart]: obj.searchStart
    //   };
    // } else {
    //   optional = {
    //     [paramsObj[type].page]: 1,
    //     [paramsObj[type].pageSize]: 10,
    //     [paramsObj[type].range]: obj.range,
    //     [paramsObj[type].searchStart]: obj.searchStart
    //   };
    //   this.plotprojectFn(obj);
    // }
    this.setState({
      ...optional
    });
  };
  // 绘图项目
  plotprojectFn = params => {
    let {
      range,
      fields,
      content,
      page,
      page_size,
      order_regulation,
      order_fileds,
      searchStart,
      type,
      download
    } = params;
    this.setState({
      [paramsObj[type].loading]: download ? false : true
    });
    let query = "";
    if (searchStart && range && range[0]) {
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
    handleFetchGet(`${paramsObj[type].apiSearch}?${query}`)
      .then(res => {
        if (res.status === 200) {
          if (download) {
            if (!res.data.results.length) {
              message.error("暂无数据！");
            }
            let arr = [];
            res.data.results.forEach((item, index) => {
              arr.push({
                ...item,
                analysis_apply_name:
                  item.analysis_project_class.analysis_apply_name
              });
            });
            let obj = {
              filter: type === "ordinary" ? sheetFilter : sheetFilterIn,
              header: type === "ordinary" ? sheetHeader : sheetHeaderIn
            };
            transformExcel(arr, obj.filter, obj.header);
          } else {
            this.dataFn(res.data, type);
          }
        } else {
          message.error("获取数据失败");
        }
      })
      .catch(err => {});
  };

  // selectedRowKeys
  onSelectChange = (selectedRowKeys, selectedRows, type) => {
    console.log(selectedRowKeys);
    this.setState(
      {
        [paramsObj[type].selectedRowKeys]: selectedRowKeys,
        [paramsObj[type].checked]: selectedRowKeys.length ? true : false
      },
      () => {}
    );
  };

  // 排序
  handleTableChange = (pagination, filters, sorter, type) => {
    // console.log(pagination);
    // console.log(sorter);
    let params = {
      order_regulation: sorter.order
        ? sorter.order === "descend"
          ? "desc"
          : "asc"
        : "",
      order_fileds: sorter.field,
      page: pagination.current,
      range: this.state[paramsObj[type].range],
      fields: this.state[paramsObj[type].fields],
      content: this.state[paramsObj[type].content],
      page_size: pagination.pageSize,
      searchStart: this.state[paramsObj[type].searchStart]
    };

    this.setState({
      [paramsObj[type].order]: params.order_regulation,
      [paramsObj[type].field]: sorter.field,
      [paramsObj[type].page]: pagination.current,
      [paramsObj[type].pageSize]: pagination.pageSize
    });
    this.plotprojectFn({ ...params, type: type });
  };

  // 选中checkbox
  checkedFn = (e, type) => {
    let obj = {};
    if (type === "common") {
      let arr = this.state[paramsObj[type].data].filter(
        item => item.shareState !== shareStatus.sharing
      );
      obj = {
        [paramsObj[type].selectedRowKeys]: e.target.checked
          ? arr.map(item => item.key)
          : []
      };
    } else {
      obj = {
        [paramsObj[type].selectedRowKeys]: e.target.checked
          ? this.state[paramsObj[type].data].map(item => item.key)
          : []
      };
    }
    this.setState({
      ...obj,
      [paramsObj[type].checked]: e.target.checked
    });
  };

  // 删除项目
  delete = type => {
    if (!this.state[paramsObj[type].selectedRowKeys].length) return;
    this.setState({
      [paramsObj[type].loading]: true
    });
    let params = {
      del_project_id_list: this.state[paramsObj[type].selectedRowKeys]
    };
    handleFetchPatch(api.delanalyproject, params)
      .then(res => {
        if (res.data.code === 2000) {
          this.plotprojectFn({
            type: type,
            order_regulation: this.state[paramsObj[type].order],
            order_fileds: this.state[paramsObj[type].field],
            page: this.state[paramsObj[type].page],
            page_size: this.state[paramsObj[type].pageSize],
            searchStart: this.state[paramsObj[type].searchStart],
            range: this.state[paramsObj[type].range],
            fields: this.state[paramsObj[type].fields],
            content: this.state[paramsObj[type].content]
          });
        } else {
          message.error("删除失败");
          this.setState({
            [paramsObj[type].loading]: false
          });
        }
      })
      .catch(err => {});
  };

  // 单元格事件
  rowCell = (val, index, type) => {
    if (
      (type === "common" || type === "com_transcriptome") &&
      val.share_state !== "分享成功"
    ) {
      message.error(`${val.share_state}不能进入！`);
      return;
    }
    history.push({
      pathname: "/project/projectList/detail",
      state: {
        type,
        project_id: val.analysis_project_id,
        dataSource: val.analysis_project_datasource,
        project_state:
          type === "common" ||
          type === "com_transcriptome" ||
          type === "com_bsaAnalysis"
            ? "successed"
            : status(val.analysis_project_state).alias,
        img: val.analysis_project_class.applysis_apply_pngpath
      }
    });
  };

  // 显示分享弹框
  modalVisibleFn = val => {
    this.setState(state => ({
      project_id: val.analysis_project_id,
      modalVisible: state.modalVisible ? false : true
    }));
  };

  // 隐藏分享弹框
  sureCancel = () => {
    this.setState({
      modalVisible: false
    });
  };

  // 删除共享
  shareDel = (type, arr) => {
    const { selectedRowKeysShare } = this.state;
    handleFetchPatch(api.del_share, {
      del_list: type === "single" ? arr : selectedRowKeysShare
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.shareList();
          this.setState({
            checkedShare: false,
            selectedRowKeysShare: []
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  // 处理分享列表数据
  processShareData = data => {
    let shareData = [];
    data.forEach((item, index) => {
      shareData.push({
        key: item.analysis_project_id,
        analysis_project_id: (
          <a
            href={`/project/projectList/detail/${
              item.analysis_project_class.analysis_apply_name ===
              "微生物群落多样性组成谱分析"
                ? "common"
                : item.analysis_project_class.analysis_apply_name ===
                  "BSA性状定位分析"
                ? "com_bsaAnalysis"
                : "com_transcriptome"
            }/${item.analysis_project_id}`}
            className="plot-project-id"
            // onClick={() =>
            //   this.rowCell(
            //     item,
            //     index,
            // item.analysis_project_class.analysis_apply_name ===
            //   "微生物群落多样性组成谱分析"
            //   ? "common"
            //   : "com_transcriptome"
            //   )
            // }
          >
            {item.analysis_project_id}
          </a>
        ),

        analysis_project_name: (
          <span>
            {item.analysis_project_name}
            <Tooltip title="修改名称">
              <Icon
                type="edit"
                className="share-alt"
                style={{ marginLeft: 5 }}
                onClick={() => this.showName("share", item)}
              />
            </Tooltip>
          </span>
        ),
        analysis_apply_name: item.analysis_project_class.analysis_apply_name,
        username: item.analysis_user.username,
        contract_id: item.contract_id,
        iproject_id: item.iproject_id,
        share_state: (
          <span className={`${shareColor[item.share_state]}`}>
            {item.share_state}
          </span>
        ),
        shareState: item.share_state,
        share_time: item.share_time,
        operate: (
          <Icon
            type="delete"
            style={{ cursor: "pointer", color: "#1890ff" }}
            onClick={() => {
              if (item.share_state === "分享中") {
                message.error(`${item.share_state}不能删除！`);
                return;
              }
              this.shareDel("single", [item.analysis_project_id]);
            }}
          />
        )
      });
    });
    this.setState({
      shareData,
      shareLoading: false
    });
  };
  // 用户共享项目列表
  shareList = () => {
    this.setState({
      shareLoading: true
    });
    handleFetchGet(api.share_list)
      .then(({ data }) => {
        this.processShareData(data);
      })
      .catch(err => {
        this.setState({
          shareLoading: false
        });
      });
  };

  render() {
    const {
      modalVisible,
      project_id,
      shareData,
      shareLoading,
      originName,
      nameVisisble,
      selectedRowKeysShare
    } = this.state;
    // 设置rowSelection
    const rowSelection = {
      onChange: (selectedRowKeys, selectedRows) =>
        this.onSelectChange(selectedRowKeys, selectedRows, "ordinary"),
      selectedRowKeys: this.state.selectedRowKeys
    };
    const rowSelectionIn = {
      onChange: (selectedRowKeys, selectedRows) =>
        this.onSelectChange(selectedRowKeys, selectedRows, "internal"),
      selectedRowKeys: this.state.selectedRowKeysIn
    };
    const rowSelectionShare = {
      onChange: (selectedRowKeys, selectedRows) =>
        this.onSelectChange(selectedRowKeys, selectedRows, "common"),
      getCheckboxProps: record => ({
        disabled: record.shareState === shareStatus.sharing,
        shareState: record.share_state
      }),
      selectedRowKeys: this.state.selectedRowKeysShare
    };
    return (
      <div className="analyse-project item-wrap-common analyse-project-table">
        <div className="top">
          <div className="title">
            <span className="title-item1">项目列表</span>
            <span className="title-item2">/</span>
            <span className="title-item3">云分析</span>
          </div>
          {/* <div className="search">
            <img
              src={require("../../../image/search_icon.png")}
              className="search-item1"
              alt=""
            />
            <Input className="search-item2" />
            <div className="search-item3">搜索</div>
          </div> */}
        </div>
        <div className="content">
          <ul className="content-user">
            <li
              className={`content-user-item2${
                this.state.tab ? " content-user-active" : ""
              }`}
              onClick={() => this.tab(1)}
            >
              派森诺项目
            </li>
            <li
              className={`content-user-item1 ${
                this.state.tab ? "" : " content-user-active"
              }`}
              onClick={() => this.tab(0)}
            >
              共享项目
            </li>
          </ul>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-start",
              margin: 20,
              paddingLeft: 12
            }}
          >
            <div className={`${this.state.tab ? "" : "hide"}`}>
              <FilterComponent
                {...{
                  exportAll: this.exportAll,
                  selectArr: selectArrIn,
                  selectChange: this.selectChange,
                  inputSearch: this.inputSearch,
                  searchChange: this.searchChange,
                  rangeChange: this.rangeChange,
                  search: this.state.contentIn,
                  range: this.state.rangeIn,
                  select: this.state.fieldsIn,
                  columnsCheckbox: false
                }}
              />
            </div>
            {/* <div className={`${this.state.tab ? "hide" : ""}`}>
              <FilterComponent
                {...{
                  exportAll: this.exportAll,
                  selectArr: selectArr,
                  selectChange: this.selectChange,
                  inputSearch: this.inputSearch,
                  searchChange: this.searchChange,
                  rangeChange: this.rangeChange,
                  search: this.state.content,
                  range: this.state.range,
                  select: this.state.fields,
                  columnsCheckbox: false
                }}
              />
              
            </div> */}
          </div>
          <div className={`content-table${this.state.tab ? "" : " hide"}`}>
            <TableComponent
              {...{
                rowSelection: rowSelectionIn,
                columns: columnsIn,
                data: this.state.dataIn,
                loading: this.state.loadingIn,
                type: "internal",
                handleTableChange: this.handleTableChange,
                total: this.state.totalIn,
                selectedRowKeys: this.state.selectedRowKeysIn,
                checkedFn: this.checkedFn,
                checked: this.state.checkedIn,
                delete: this.delete
              }}
            />
          </div>
          <div className={`content-table${this.state.tab ? " hide" : ""}`}>
            {/* <TableComponent
              {...{
                rowSelection: rowSelection,
                columns: columns,
                data: this.state.data,
                loading: this.state.loading,
                type: "ordinary",
                handleTableChange: this.handleTableChange,
                total: this.state.total,
                selectedRowKeys: this.state.selectedRowKeys,
                checkedFn: this.checkedFn,
                checked: this.state.checked,
                delete: this.delete
              }}
            /> */}
            <Table
              scroll={{ x: "100%" }}
              columns={shareColumns}
              dataSource={shareData}
              loading={shareLoading}
              pagination={false}
              rowSelection={rowSelectionShare}
            />
            <div style={{ marginTop: 70, marginLeft: -9 }}>
              <DelAllComponent
                {...{
                  data: shareData,
                  selectedRowKeys: selectedRowKeysShare,
                  type: "common",
                  checkedFn: this.checkedFn,
                  checked: this.state.checkedShare,
                  delete: this.shareDel
                }}
              />
            </div>
            {modalVisible ? (
              <ShareProject
                id={project_id}
                visible={modalVisible}
                sureCancel={this.sureCancel}
                {...this.props}
              />
            ) : (
              ""
            )}
            {nameVisisble ? (
              <EditProjectName
                value={originName}
                callback={this.editName}
                originDisabled={true}
              />
            ) : (
              ""
            )}
          </div>
        </div>
      </div>
    );
  }
}
