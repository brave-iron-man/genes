import React, { PureComponent } from "react";
import qs from "qs";
import {
  Table,
  Pagination,
  ConfigProvider,
  Checkbox,
  Icon,
  message,
  Popconfirm
} from "antd";
import zhCN from "antd/es/locale/zh_CN";
import BreaddcrumbOwn from "../../common/BreadcrumbOwn";
import DocCenterEmpty from "../../common/DocCenterEmpty";
import { IconFont, IconFontSymbol } from "./../../common/IconFontComponent";
import {
  handleFetchPut,
  handleFetchGet,
  handleFetchPatch,
  handleFetchDelete,
  handleFetchPostJson
} from "../../../request/request";
import { history } from "../../../App";
import api from "../../../fetch/fetch";
import "../../../style/cloudPlot";
const columns = [
  {
    title: "主题",
    dataIndex: "theme"
  },
  {
    title: "修改时间",
    dataIndex: "time"
  },
  {
    title: "所属类别",
    dataIndex: "type"
  },
  {
    title: "创建人",
    dataIndex: "creator"
  },
  {
    title: "发布状态",
    dataIndex: "status"
  },
  {
    title: "操作",
    dataIndex: "operate"
  }
];
export default class CloudCenter extends PureComponent {
  state = {
    page: 1,
    total: 50,
    pageSize: 10,
    show: false,
    loading: false,
    dataSource: [],
    selectedRowKeys: []
  };
  componentDidMount() {
    this.plotList();
  }

  // 创建文档时生成doc_id
  docId = () => {
    const { newBread } = this.props;
    handleFetchPostJson(api.doc, {
      parent_class: this.props.page
    })
      .then(({ data }) => {
        if (data.code === 2001) {
          this.goEditor({
            type: "add",
            bread: newBread,
            id: data.doc_id
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  // 发布
  publishFn = params => {
    handleFetchPut(api.doc + params.id + "/", {
      is_public: !params.is_public
    })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.plotList();
          message.success(`${params.is_public ? "撤回文档！" : "发布成功！"}`);
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  dataFn = data => {
    let dataSource = [];
    data.results.map((item, index) => {
      dataSource.push({
        key: item.id,
        theme: (
          <span
            className="cloud-theme"
            onClick={() =>
              this.goDetail({
                id: item.id,
                title: item.title,
                url: item.doc_addr,
                tag: item.sub_class,
                is_public: item.is_public
              })
            }
          >
            {item.title}
          </span>
        ),
        time: item.update_time,
        type: item.sub_class,
        creator: item.doc_user,
        status: (
          <span className={`${item.is_public ? "success-color" : "waiting"}`}>
            {item.is_public ? "已发布" : "待发布"}
          </span>
        ),
        operate: (
          <span className="cloud-operate-container">
            <span
              onClick={() => this.publishFn(item)}
              className={`cloud-publish-wrap ${item.is_public ? " hide" : ""}`}
            >
              <IconFont icon="icon-fabu" style={{ marginRight: 5 }} />
              发布
            </span>
            <span
              onClick={() => this.publishFn(item)}
              className={`cloud-publish-wrap ${item.is_public ? "" : " hide"}`}
            >
              <IconFont icon="icon-chehui" style={{ marginRight: 5 }} />
              撤销
            </span>
            <Icon
              type="edit"
              className="cloud-editor-icon"
              onClick={() =>
                this.goEditor({
                  id: item.id,
                  type: "editor",
                  title: item.title,
                  url: item.doc_addr,
                  tag: item.sub_class,
                  is_public: item.is_public,
                  bread: this.props.editorBread
                })
              }
            />
          </span>
        )
      });
    });
    this.setState({
      total: data.count,
      selectedRowKeys: [],
      dataSource: dataSource,
      show: data.results.length ? false : true
    });
  };

  // 获取云绘图、云分析、云学院
  plotList = () => {
    let { page } = this.state;
    handleFetchGet(
      `${api.doc_list}?doc_class=${this.props.page}&page=${page}&page_size=10`
    )
      .then(res => {
        if (res.status === 200) {
          this.dataFn(res.data);
        } else {
          this.setState({
            show: true
          });
        }
      })
      .catch(err => {
        this.setState({
          show: true
        });
      });
  };

  // 去编辑
  goEditor = obj => {
    const { page, route } = this.props;
    history.push({
      pathname: "/backend/center/cloudeditor",
      state: {
        ...obj,
        page: page,
        route: route
      }
    });
  };

  // 去详情页
  goDetail = obj => {
    history.push({
      pathname: "/backend/center/clouddetail",
      state: {
        ...obj,
        detailBread: this.props.detailBread,
        bread: this.props.editorBread,
        route: this.props.route,
        page: this.props.page
      }
    });
  };

  // 手动选中数据
  checkKeys = () => {
    let keys = [];
    let data = [...this.state.dataSource];
    data.forEach((item, index) => {
      keys.push(item.key);
    });
    return keys;
  };
  // checkbox
  checkboxChange = e => {
    this.setState({
      selectedRowKeys: e.target.checked ? [...this.checkKeys()] : []
    });
  };
  // 删除
  delete = () => {
    const { selectedRowKeys } = this.state;
    if (!selectedRowKeys.length) return;
    // handleFetchPatch(api.deldoc, {
    handleFetchDelete(`${api.doc}${selectedRowKeys.join("_")}`)
      .then(res => {
        if (res.data.code === 2006) {
          this.plotList();
        } else {
          message.error("删除失败！");
        }
      })
      .catch(err => {});
  };
  // 分页
  onPaginationChange = (page, pageSize) => {
    this.setState(
      {
        page
      },
      () => {
        this.plotList();
      }
    );
  };
  render() {
    const { pageSize, total, selectedRowKeys, dataSource } = this.state;
    const rowSelection = {
      onChange: (selectedRowKeys, selectedRows) => {
        // console.log(selectedRowKeys);
        // console.log(selectedRows);
        this.setState({
          selectedRowKeys: selectedRowKeys
        });
      },
      selectedRowKeys: this.state.selectedRowKeys
    };
    return (
      <div className="cloud-plot">
        <div className="cloud-plot-bread">
          <BreaddcrumbOwn breadcrumb={this.props.titleBread} />
        </div>
        <div className="cloud-plot-main">
          {this.state.show ? (
            <DocCenterEmpty
              createDoc={this.docId}
              // newBread={this.props.newBread}
              // page={this.props.page}
              // route={this.props.route}
            />
          ) : (
            ""
          )}
          <div
            className={`cp-main-table${
              this.state.dataSource.length ? "" : " hide"
            }`}
          >
            <ConfigProvider locale={zhCN}>
              <Table
                pagination={false}
                columns={columns}
                dataSource={dataSource}
                rowSelection={rowSelection}
                // onChange={this.tableChange}
              />
            </ConfigProvider>
            <div className="cpm-table-pagination">
              <div className="cpmt-pagination-operate">
                <Checkbox
                  indeterminate={
                    selectedRowKeys.length &&
                    selectedRowKeys.length !== dataSource.length
                  }
                  checked={
                    selectedRowKeys.length &&
                    selectedRowKeys.length === dataSource.length
                  }
                  onChange={this.checkboxChange}
                  className="cpmtp-operate-checkbox"
                />
                {/* <Popconfirm
                  title="确定要删除吗？"
                  okText="确定"
                  cancelText="取消"
                  onConfirm={() => props.delete(props.type)}
                  disabled={props.checked ? false : true}
                > */}
                <div
                  onClick={this.delete}
                  className={`cpmtp-operate-del ${
                    selectedRowKeys.length ? " cpmtp-operate-del-active" : ""
                  }`}
                >
                  删除
                </div>
                {/* </Popconfirm> */}

                <div
                  // onClick={() =>
                  //   this.goEditor({
                  //     type: "add",
                  //     bread: this.props.newBread
                  //   })
                  // }
                  onClick={this.docId}
                  className="cpmtp-operate-add linear-gradient-btn-hover"
                >
                  添加文档
                </div>
              </div>
              <ConfigProvider locale={zhCN}>
                <Pagination
                  size="small"
                  total={total}
                  showQuickJumper
                  pageSize={pageSize}
                  onChange={this.onPaginationChange}
                  showTotal={count => `共 ${count} 条`}
                />
              </ConfigProvider>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
