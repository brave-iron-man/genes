import React, { Component } from "react";
import { Table, ConfigProvider, Pagination, Checkbox, message } from "antd";
import zhCN from "antd/es/locale/zh_CN";
import BreadcrumbOwn from "../../common/BreadcrumbOwn";
import { history } from "../../../App";
import api from "../../../fetch/fetch";
import {
  handleFetchGet,
  handleFetchPost,
  handleFetchDelete,
  handleFetchPatch,
  handleFetchPostJson
} from "../../../request/request";

import "../../../style/mail";
const breadcrumb = ["消息中心", "反馈列表"];
const columns = [
  {
    title: "主题",
    dataIndex: "theme"
    // sorter: true
  },
  {
    title: "发布时间",
    dataIndex: "time"
    // sorter: true
  },
  {
    title: "类型",
    dataIndex: "type"
    // sorter: true
  }
];

// 管理员columns
const adminColumns = [
  ...columns,
  {
    title: "发送人",
    dataIndex: "send"
  }
];
adminColumns.splice(2, 0, {
  title: "状态",
  dataIndex: "state"
});

// 组件
const ButtonComponent = props => {
  return (
    <div onClick={props.fn} className={props.class}>
      {props.txt}
    </div>
  );
};

export default class Mail extends Component {
  state = {
    admin: JSON.parse(sessionStorage.getItem("admin")), // 管理员
    loading: false,
    data: [],
    adminChecks: [],
    page: 1, // 当前页
    total: 0,
    pageSize: 10, // 每页条数
    selectedRowKeys: [] // 选中的keys
  };

  async componentDidMount() {
    this.messList(1);
  }

  // 处理table数据
  dataFn = res => {
    let arr = [];
    let replyArr = [];
    res.res_list.forEach((val, index) => {
      arr.push({
        key: val.mess_id,
        theme: (
          <span onClick={() => this.goDetail(val)} className="ms-cell ms-read">
            {val.title}
          </span>
        ),
        time: val.send_time,
        state: val.state,
        type: val.type,
        id: val.mess_id,
        send: val.send_user
      });
      if (val.state !== "已回复") {
        replyArr.push(val);
      }
    });
    this.setState({
      data: arr,
      adminChecks: replyArr,
      loading: false,
      total: res.count
    });
  };
  // 用户、管理员反馈列表
  messList = page => {
    this.setState({
      loading: true,
      page: page
    });
    let feedback;
    feedback = this.state.admin ? api.admin_feedback : api.mess_list;
    handleFetchPost(feedback, {
      page: page
    })
      .then(res => {
        if (res.data.code === 2000) {
          this.dataFn(res.data);
        }
      })
      .catch(err => {});
  };
  // 删除反馈
  delete = () => {
    // console.log(this.state.selectedRowKeys);
    if (!this.state.selectedRowKeys.length) {
      return;
    }
    handleFetchPost(api.mess_table, {
      feed_list: JSON.stringify(this.state.selectedRowKeys)
    })
      .then(res => {
        if (res.data.code === 2000) {
          let page = this.state.total;
          page =
            page - this.state.selectedRowKeys.length <= 0
              ? 1
              : Math.ceil((page - this.state.selectedRowKeys.length) / 10);

          this.setState({
            page: page,
            selectedRowKeys: []
          });
          this.messList(page);
        } else {
          message.error("删除失败！");
        }
      })
      .catch(err => {});
    // let data = [...this.state.data];
    // let keys = [...this.state.selectedRowKeys];
    // keys.forEach((item, i) => {
    //   for (let j = 0; j < data.length; j++) {
    //     if (data[j].key === item) {
    //       data.splice(j, 1);
    //       --j;
    //     }
    //   }
    // });
    // this.setState({
    //   data: data,
    //   selectedRowKeys: []
    // });
  };

  // 标记已读未读
  read = type => {
    if (!this.state.selectedRowKeys.length) {
      return;
    }
    handleFetchPatch(api.admin_mark_feedback, {
      type: type,
      mess_id_list: this.state.selectedRowKeys
    })
      .then(res => {
        if (res.data.code === 2000) {
          this.messList(this.state.page);
          this.setState({
            selectedRowKeys: []
          });
        } else {
          message.error("标记失败，请重新尝试！");
        }
      })
      .catch(err => {});
  };

  // 表格change
  tableChange = (pagination, filters, sorter) => {
    console.log(sorter);
  };
  // 判断是否显示回复按钮
  isReply = status => {
    let bool;
    if (!this.state.admin || !status) {
      bool = true;
    } else {
      bool = status === "已回复" ? true : false;
    }
    return bool;
  };
  // 去详情页
  goDetail = val => {
    history.push({
      pathname: "/backend/mailWrap/mailDetail",
      state: {
        id: val.mess_id,
        from: "feedbackList",
        reply: this.isReply(val.state)
      }
    });
  };

  // 分页
  onPaginationChange = (page, pageSize) => {
    this.messList(page);
    // this.setState({
    //   page: page,
    //   pageSize: pageSize
    // });
  };

  // 选择每页的条数
  onShowSizeChange = (current, size) => {
    this.setState({
      page: current,
      pageSize: size
    });
  };

  // 手动选中
  checkKeys = () => {
    let keys = [];
    let data = [...this.state.adminChecks];
    data.forEach((item, index) => {
      keys.push(item.mess_id);
    });
    return keys;
  };
  // 底部checkbox
  checkboxChange = e => {
    this.setState({
      // adminChecks: e.target.checked ? [...this.checkKeys()] : [],
      selectedRowKeys: e.target.checked ? [...this.checkKeys()] : []
    });
  };

  render() {
    const { pageSize, total, selectedRowKeys, data, adminChecks } = this.state;
    const rowSelection = {
      onChange: (selectedRowKeys, selectedRows) => {
        // console.log(selectedRowKeys);
        // console.log(selectedRows);
        this.setState({
          selectedRowKeys: selectedRowKeys
        });
      },
      getCheckboxProps: record => ({
        disabled: record.state === "已回复"
      }),
      selectedRowKeys: this.state.selectedRowKeys
    };
    return (
      <div className="message">
        <div className="title">
          <BreadcrumbOwn breadcrumb={breadcrumb} />
          <div className="title-item2">
            <img
              alt=""
              src={require("../../../image/search_icon.png")}
              className="search-icon"
            />
            <input type="text" placeholder="搜索" className="search" />
          </div>
        </div>
        <div className="message-section">
          <div className="message-section-table">
            <ConfigProvider locale={zhCN}>
              <Table
                pagination={false}
                columns={this.state.admin ? adminColumns : columns}
                dataSource={data}
                rowSelection={rowSelection}
                // onChange={this.tableChange}
              />
            </ConfigProvider>
            <div className="mst-pagination">
              <div className="mstp-operate">
                <Checkbox
                  disabled={data.length && !adminChecks.length ? true : false}
                  indeterminate={
                    selectedRowKeys.length &&
                    selectedRowKeys.length !== adminChecks.length
                      ? true
                      : false
                  }
                  checked={
                    data.length &&
                    selectedRowKeys.length &&
                    adminChecks.length === selectedRowKeys.length
                  }
                  onChange={this.checkboxChange}
                />
                <div className={`${this.state.admin ? " hide" : " show-flex"}`}>
                  <ButtonComponent
                    {...{
                      txt: "删除",
                      fn: this.delete,
                      class: `mstp-operate-del${
                        this.state.selectedRowKeys.length
                          ? " message-active"
                          : ""
                      }`
                    }}
                  />
                  <ButtonComponent
                    {...{
                      txt: "添加反馈",
                      fn: () => {
                        history.push({
                          pathname: "/backend/mailWrap/feedback",
                          state: {
                            status: "feedback"
                          }
                        });
                      },
                      class: `mstp-operate-del message-active${
                        this.state.admin ? " hide" : ""
                      }`
                    }}
                  />
                </div>
                <div className={`${this.state.admin ? " show-flex" : " hide"}`}>
                  <ButtonComponent
                    {...{
                      txt: "标记已读",
                      fn: () => {
                        this.read("read");
                      },
                      class: `mstp-operate-del${
                        this.state.selectedRowKeys.length
                          ? " message-active"
                          : ""
                      }`
                    }}
                  />
                  <ButtonComponent
                    {...{
                      txt: "标记未读",
                      fn: () => {
                        this.read("unread");
                      },
                      class: `mstp-operate-del${
                        this.state.selectedRowKeys.length
                          ? " message-active"
                          : ""
                      }`
                    }}
                  />
                </div>
              </div>
              <ConfigProvider locale={zhCN}>
                <Pagination
                  size="small"
                  total={total}
                  // showSizeChanger
                  showQuickJumper
                  pageSize={pageSize}
                  onChange={this.onPaginationChange}
                  showTotal={count => `共 ${count} 条`}
                  // onShowSizeChange={this.onShowSizeChange}
                  // pageSizeOptions={["10", "20", "30", "40"]}
                />
              </ConfigProvider>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
