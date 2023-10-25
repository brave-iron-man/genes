import React, { Component, Fragment } from "react";
import {
  Table,
  Checkbox,
  ConfigProvider,
  message,
  Popconfirm,
  Icon,
  Tooltip
} from "antd";
import locale from "antd/lib/locale-provider/zh_CN";
import "moment/locale/zh-cn";
import ShareProject from "../common/ShareProject";
import { history } from "../../App";
import ExportJsonExcel from "js-export-excel";
import FilterComponent from "../common/FilterComponent";
import { IconFont } from "../common/IconFontComponent";
import EditProjectName from "../common/EditProjectName";
import api from "../../fetch/fetch";
import {
  handleFetchGet,
  handleFetchPatch,
  handleFetchPostJson
} from "../../request/request";
import "../../style/itemWrapCommon";
import "../../style/analyseProject";
const shareStatus = {
  success: "分享成功",
  fail: "分享失败",
  sharing: "分享中"
};

const shareColor = {
  分享成功: "success-color",
  分享失败: "fail-color",
  分享中: "ongoing"
};
const paramsObj = {
  share: {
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
    selectedRowKeys: "selectedRowKeys",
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
    selectedRowKeys: "selectedRowKeysIn",
    apiSearch: api.inner_search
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

  let toExcel = new ExportJsonExcel(option);
  toExcel.saveExcel();
};
const DelAllComponent = props => {
  let arr = [];
  if (props.type === "share") {
    arr = props.data.filter(item => item.shareState !== shareStatus.sharing);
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
];

export const isMicrobiome = name => {
  let arr = [
      "三代全长群落组成谱分析",
      "功能基因群落组成谱分析",
      "菌群多样性组成谱分析"
    ],
    isArr = [];
  arr.forEach(item => {
    isArr.push(name.search(item) !== -1);
  });
  return isArr.indexOf(true) !== -1;
};

export const tip_obj = {
  MD: "inner",
  TR: "transcriptome",
  BS: "bsaAnalysis",
  SC: "scAnalysis",
  MG: "metagenome",
  MT: "macrotrans",
  MI: "untargeted",
  microbiome: "microbiome",
  MR: "metagene"
};

class AnalyseProject extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tab: "internal",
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
      fieldsIn: "iproject_id",
      range: [],
      rangeIn: [],
      content: "",
      contentIn: "",
      modalVisible: false,
      shareUserErr: "",
      project_id: "",
      nameType: "",
      originName: "",
      name_project_id: "",
      nameVisisble: false
    };
  }

  componentDidMount() {
    this.plotprojectFn(this.getSearch());
    this.shareList();
  }

  // tab切换
  tab = tab => {
    this.setState({
      tab
    });
  };

  directTo = params => {
    history.push({
      pathname: "/project/projectList/detail",
      state: { ...params }
    });
  };

  dataFn = (res, type) => {
    let data = [];
    res.results.forEach(val => {
      data.push({
        key: val.analysis_project_id,
        analysis_project_id: (
          <a
            onClick={() => {
              let tips = val.analysis_project_id.substr(0, 2);
              this.directTo({
                project_id: val.analysis_project_id,
                type: isMicrobiome(
                  val.analysis_project_class.analysis_apply_name
                )
                  ? tip_obj.microbiome
                  : tip_obj[tips],
                project_state: val.analysis_project_state,
                img: val.analysis_project_class.applysis_apply_pngpath
              });
            }}
            className="plot-project-id"
            style={{ lineHeight: 1 }}
          >
            {val.analysis_project_id}
            {val.contract_id === "DemoContractID" ? (
              <IconFont
                icon="icon-tag"
                style={{ fontSize: 16, marginLeft: 5, color: "#64B1FF" }}
              />
            ) : null}
          </a>
        ),
        analysis_project_name: (
          <span style={{ display: "flex", alignItems: "center" }}>
            <span>{val.analysis_project_name}</span>
            {type === "internal" ? (
              <Tooltip title="修改名称">
                <Icon
                  type="edit"
                  className="share-alt"
                  onClick={() => this.showName("analysis", val)}
                />
              </Tooltip>
            ) : null}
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
            <Icon
              type="share-alt"
              className="share-alt"
              onClick={() => this.modalVisibleFn(val)}
            />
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

  // 获取列表请求参数
  getSearch = () => {
    const state = this.state;
    const { tab } = this.state;
    const search = {
      type: tab,
      range: state[paramsObj[tab].range],
      fields: state[paramsObj[tab].fields],
      content: state[paramsObj[tab].content],
      page: state[paramsObj[tab].page],
      page_size: state[paramsObj[tab].pageSize],
      order_regulation: state[paramsObj[tab].order],
      order_fileds: state[paramsObj[tab].field]
    };
    return search;
  };

  editName = (type, value) => {
    const { nameType, name_project_id } = this.state;
    if (type === "cancel") {
      this.setState({
        nameVisisble: false
      });
    } else {
      handleFetchPostJson(api.alter_proname, {
        type: nameType,
        new_name: value,
        project_id: name_project_id
      }).then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            nameVisisble: false
          });
          if (nameType === "share") {
            this.shareList();
          } else {
            this.plotprojectFn(this.getSearch());
          }
        }
        message.success(data.message);
      });
    }
  };

  // 导出全部
  exportAll = () => {
    const state = this.state;
    const { tab } = this.state;
    this.plotprojectFn({
      page: 1,
      type: tab,
      download: "excel",
      range: state[paramsObj[tab].range],
      fields: state[paramsObj[tab].fields],
      content: state[paramsObj[tab].content],
      page_size: state[paramsObj[tab].total]
    });
  };

  // 选择select
  selectChange = value => {
    const { tab } = this.state;
    this.setState({
      [paramsObj[tab].fields]: value
    });
  };

  // 搜索按钮
  inputSearch = () => {
    const { tab } = this.state;
    this.setState(
      {
        [paramsObj[tab].page]: 1,
        [paramsObj[tab].pageSize]: 10
      },
      () => {
        this.plotprojectFn(this.getSearch());
      }
    );
  };

  // 搜索
  searchChange = e => {
    let value = e.target.value;
    const { tab } = this.state;
    this.setState(
      {
        [paramsObj[tab].page]: 1,
        [paramsObj[tab].pageSize]: 10,
        [paramsObj[tab].content]: value.replace(/\s/g, "")
      },
      () => {
        if (!value) {
          this.plotprojectFn(this.getSearch());
        }
      }
    );
  };

  // 时间选择
  rangeChange = (dates, dateStrings) => {
    const { tab } = this.state;
    let optional = {
      [paramsObj[tab].page]: 1,
      [paramsObj[tab].pageSize]: 10,
      [paramsObj[tab].range]: dateStrings
    };

    this.setState(
      {
        ...optional
      },
      () => {
        if (!dateStrings[0]) {
          this.plotprojectFn(this.getSearch());
        }
      }
    );
  };
  // 绘图项目
  plotprojectFn = params => {
    let state = this.state;
    let {
      range,
      fields,
      content,
      page,
      page_size,
      order_regulation,
      order_fileds,
      type,
      download
    } = params;
    if (!download && state[paramsObj[type].loading]) return;
    this.setState({
      [paramsObj[type].loading]: download ? false : true
    });
    let query = "";
    if (range && range[0]) {
      query += `start_time=${range[0]}&end_time=${range[1]}&`;
    }
    if (fields && content) {
      query += `fields=${fields}&content=${content}&`;
    }
    if (page) {
      query += `page=${page}&page_size=${page_size}`;
    }
    if (order_regulation) {
      query += `&order_regulation=${order_regulation}&order_fileds=${order_fileds}`;
    }
    handleFetchGet(`${paramsObj[type].apiSearch}?${query}`).then(res => {
      if (res.status === 200) {
        if (download) {
          if (!res.data.results.length) {
            message.error("暂无数据！");
          }
          let arr = [];
          res.data.results.forEach(item => {
            arr.push({
              ...item,
              analysis_apply_name:
                item.analysis_project_class.analysis_apply_name
            });
          });
          let obj = {
            filter: type === "share" ? sheetFilter : sheetFilterIn,
            header: type === "share" ? sheetHeader : sheetHeaderIn
          };
          transformExcel(arr, obj.filter, obj.header);
        } else {
          this.dataFn(res.data, type);
        }
      } else {
        message.error("获取数据失败");
      }
    });
  };

  // selectedRowKeys
  onSelectChange = (selectedRowKeys, selectedRows, type) => {
    this.setState({
      [paramsObj[type].selectedRowKeys]: selectedRowKeys,
      [paramsObj[type].checked]: selectedRowKeys.length ? true : false
    });
  };

  // 排序
  handleTableChange = (pagination, filters, sorter, type) => {
    const order = sorter.order
      ? sorter.order === "descend"
        ? "desc"
        : "asc"
      : "";
    this.setState(
      {
        [paramsObj[type].order]: order,
        [paramsObj[type].field]: sorter.field,
        [paramsObj[type].page]: pagination.current,
        [paramsObj[type].pageSize]: pagination.pageSize
      },
      () => {
        this.plotprojectFn(this.getSearch());
      }
    );
  };

  // 选中checkbox
  checkedFn = (e, type) => {
    let obj = {};
    let state = this.state;
    let checked = e.target.checked;
    if (type === "share") {
      let arr = state[paramsObj[type].data].filter(
        item => item.shareState !== shareStatus.sharing
      );
      obj = {
        [paramsObj[type].selectedRowKeys]: checked
          ? arr.map(item => item.key)
          : []
      };
    } else {
      obj = {
        [paramsObj[type].selectedRowKeys]: checked
          ? state[paramsObj[type].data].map(item => item.key)
          : []
      };
    }
    this.setState({
      ...obj,
      [paramsObj[type].checked]: checked
    });
  };

  // 删除项目
  delete = type => {
    let state = this.state;
    if (!state[paramsObj[type].selectedRowKeys].length) return;
    this.setState({
      [paramsObj[type].loading]: true
    });
    let params = {
      del_project_id_list: state[paramsObj[type].selectedRowKeys]
    };
    handleFetchPatch(api.delanalyproject, params).then(({ data }) => {
      this.setState(
        {
          [paramsObj[type].loading]: false
        },
        () => {
          if (data.code === 2000) {
            this.plotprojectFn(this.getSearch());
          } else {
            message.error(data.message);
          }
        }
      );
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
    const { selectedRowKeys } = this.state;
    handleFetchPatch(api.del_share, {
      del_list: type === "single" ? arr : selectedRowKeys
    }).then(({ data }) => {
      if (data.code === 2000) {
        this.shareList();
        this.setState({
          checked: false,
          selectedRowKeys: []
        });
      } else {
        message.error(data.message);
      }
    });
  };

  // 处理分享列表数据
  processShareData = arr => {
    let data = [];
    arr.forEach(item => {
      data.push({
        key: item.analysis_project_id,
        analysis_project_id: (
          <a
            onClick={() => {
              let tips = item.analysis_project_id.substr(0, 2);
              this.directTo({
                project_id: item.analysis_project_id,
                type: isMicrobiome(
                  item.analysis_project_class.analysis_apply_name
                )
                  ? `com_${tip_obj.microbiome}`
                  : tips == "MD"
                  ? "common"
                  : `com_${tip_obj[tips]}`,
                project_state: item.share_state,
                img: item.analysis_project_class.applysis_apply_pngpath
              });
            }}
            className="plot-project-id"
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
      data,
      loading: false
    });
  };
  // 用户共享项目列表
  shareList = () => {
    this.setState({
      loading: true
    });
    handleFetchGet(api.share_list)
      .then(({ data }) => {
        this.processShareData(data);
      })
      .catch(() => {
        this.setState({
          loading: false
        });
      });
  };

  render() {
    const {
      tab,
      modalVisible,
      project_id,
      originName,
      nameVisisble,
      selectedRowKeys,
      selectedRowKeysIn,
      contentIn,
      rangeIn,
      fieldsIn,
      dataIn,
      loadingIn,
      totalIn,
      checkedIn,
      data,
      loading,
      checked
    } = this.state;

    const rowSelectionIn = {
      onChange: (selectedRowKeys, selectedRows) =>
        this.onSelectChange(selectedRowKeys, selectedRows, "internal"),
      selectedRowKeys: selectedRowKeysIn
    };
    const rowSelectionShare = {
      onChange: (selectedRowKeys, selectedRows) =>
        this.onSelectChange(selectedRowKeys, selectedRows, "share"),
      getCheckboxProps: record => ({
        disabled: record.shareState === shareStatus.sharing,
        shareState: record.share_state
      }),
      selectedRowKeys: selectedRowKeys
    };

    return (
      <div className="analyse-project item-wrap-common analyse-project-table">
        <div className="top">
          <div className="title">
            <span className="title-item1">项目列表</span>
            <span className="title-item2">/</span>
            <span className="title-item3">云分析</span>
          </div>
        </div>
        <div className="content">
          <ul className="content-user">
            <li
              className={`content-user-item2${
                tab === "internal" ? " content-user-active" : ""
              }`}
              onClick={() => this.tab("internal")}
            >
              派森诺项目
            </li>
            <li
              className={`content-user-item1 ${
                tab === "internal" ? "" : " content-user-active"
              }`}
              onClick={() => this.tab("share")}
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
            <div className={`${tab === "internal" ? "" : "hide"}`}>
              <FilterComponent
                {...{
                  exportAll: this.exportAll,
                  selectChange: this.selectChange,
                  inputSearch: this.inputSearch,
                  searchChange: this.searchChange,
                  rangeChange: this.rangeChange,
                  search: contentIn,
                  range: rangeIn,
                  select: fieldsIn,
                  selectArr: selectArrIn,
                  columnsCheckbox: false
                }}
              />
            </div>
          </div>
          <div className={`content-table${tab === "internal" ? "" : " hide"}`}>
            <TableComponent
              {...{
                rowSelection: rowSelectionIn,
                columns: columnsIn,
                data: dataIn,
                loading: loadingIn,
                type: "internal",
                total: totalIn,
                checked: checkedIn,
                selectedRowKeys: selectedRowKeysIn,
                handleTableChange: this.handleTableChange,
                checkedFn: this.checkedFn,
                delete: this.delete
              }}
            />
          </div>
          <div className={`content-table${tab === "internal" ? " hide" : ""}`}>
            <Table
              pagination={false}
              scroll={{ x: "100%" }}
              columns={shareColumns}
              dataSource={data}
              loading={loading}
              rowSelection={rowSelectionShare}
            />
            <div style={{ marginTop: 70, marginLeft: -9 }}>
              <DelAllComponent
                {...{
                  type: "share",
                  data: data,
                  checked: checked,
                  selectedRowKeys: selectedRowKeys,
                  delete: this.shareDel,
                  checkedFn: this.checkedFn
                }}
              />
            </div>
          </div>
        </div>
        {modalVisible ? (
          <ShareProject
            id={project_id}
            visible={modalVisible}
            sureCancel={this.sureCancel}
            {...this.props}
          />
        ) : null}
        {nameVisisble ? (
          <EditProjectName
            value={originName}
            callback={this.editName}
            originDisabled={true}
          />
        ) : null}
      </div>
    );
  }
}

export default AnalyseProject;
