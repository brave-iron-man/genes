import React, { Component } from "react";
import PubSub from "pubsub-js";
import { Table, ConfigProvider, Pagination, Checkbox, message } from "antd";
import zhCN from "antd/es/locale/zh_CN";
import { IconFont } from "../../common/IconFontComponent";
import BreadcrumbOwn from "../../common/BreadcrumbOwn";
import { history } from "../../../App";
import api from "../../../fetch/fetch";
import {
  handleFetchGet,
  handleFetchPost,
  handleFetchPatch
} from "../../../request/request";
import "../../../style/mail";
const breadcrumb = ["消息中心", "站内信"];
const ButtonComponent = props => {
  return (
    <div onClick={props.fn} className={props.class}>
      {props.txt}
    </div>
  );
};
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
const adminColumns = [
  ...columns,
  {
    title: "收件人",
    dataIndex: "recipients"
  }
];
export default class Mail extends Component {
  state = {
    admin: JSON.parse(sessionStorage.getItem("admin")),
    data: [],
    page: 1, // 当前页
    count: 0,
    pageSize: 10, // 每页条数
    selectedRowKeys: [] // 选中的keys
  };

  async componentDidMount() {
    this.getMail(1);
  }

  // 表格change
  tableChange = (pagination, filters, sorter) => {
    console.log(sorter);
  };
  // 去详情页
  goDetail = val => {
    history.push({
      pathname: "/backend/mailWrap/mailDetail",
      state: {
        id: val.mess_id,
        from: "mail",
        reply: true,
        readStatus: val.state
      }
    });
  };

  // 分页
  onPaginationChange = (page, pageSize) => {
    this.setState({
      page: page
      // pageSize: pageSize
    });
    this.getMail(page);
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
    let data = [...this.state.data];
    data.forEach((item, index) => {
      keys.push(item.key);
    });
    return keys;
  };
  // 底部checkbox
  checkboxChange = e => {
    this.setState({
      selectedRowKeys: e.target.checked ? [...this.checkKeys()] : []
    });
  };
  // 删除
  delete = () => {
    if (!this.state.selectedRowKeys.length) {
      return;
    }
    let del = this.state.admin ? api.inmail : api.del_user_inmail;
    handleFetchPost(del, {
      mess_id_list: JSON.stringify(this.state.selectedRowKeys)
    })
      .then(res => {
        if (res.data.code === 2000) {
          let page = this.state.count;
          page =
            page - this.state.selectedRowKeys.length <= 0
              ? 1
              : Math.ceil((page - this.state.selectedRowKeys.length) / 10);
          this.setState({
            page: page,
            selectedRowKeys: []
          });
          this.getMail(page);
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
  // 标记已读/标记未读
  markRead = type => {
    if (!this.state.selectedRowKeys.length) {
      return;
    }
    handleFetchPost(api.mark_user_inmail, {
      type: type,
      mess_id_list: JSON.stringify(this.state.selectedRowKeys)
    })
      .then(res => {
        if (res.data.code === 2000) {
          message.success("标记成功！");
          this.setState({
            selectedRowKeys: []
          });
          this.getMail(this.state.page);
          PubSub.publish("infoCenter", "消息中心");
        } else {
          message.error("标记失败，请重新标记！");
        }
      })
      .catch(err => {});
  };

  dataFn = list => {
    let data = [];
    list.forEach((val, index) => {
      data.push({
        key: val.mess_id,
        theme: (
          <span onClick={() => this.goDetail(val)}>
            <IconFont
              icon="icon-message_linear1"
              style={{
                marginLeft: -20,
                marginRight: 10,
                fontSize: 12,
                color: !val.state || val.state === "未读" ? "#53A9FF" : "#999"
              }}
            />
            <span
              className={`ms-cell ${
                this.state.admin
                  ? " ms-read"
                  : !val.state || val.state === "未读"
                  ? " ms-unread"
                  : " ms-read"
              }`}
            >
              {val.title}
            </span>
          </span>
        ),
        time: val.send_time,
        type: val.type,
        recipients: val.rec_user ? val.rec_user : "系统用户"
      });
    });
    this.setState({
      data: data
    });
  };

  // 获取用户和管理员站内信
  getMail = page => {
    let mail = this.state.admin ? api.admin_inmail : api.user_inmail;
    handleFetchPost(mail, {
      page: page
    })
      .then(res => {
        if (res.data.code === 2000) {
          let list = this.state.admin ? res.data.res_list : res.data.data;
          this.dataFn(list);
          this.setState({
            count: res.data.count
          });
        }
      })
      .catch(err => {});
  };
  render() {
    const { pageSize, count, selectedRowKeys, data } = this.state;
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
            <div className={`ms-table-info${this.state.admin ? "" : " hide"}`}>
              <ButtonComponent
                {...{
                  fn: () => {
                    history.push({
                      pathname: "/backend/mailWrap/feedback",
                      state: {
                        status: "mail"
                      }
                    });
                  },
                  txt: "发送信息",
                  class: "mst-info-item1 linear-gradient-btn-hover"
                }}
              />
              <ButtonComponent
                {...{
                  txt: "删除",
                  fn: this.delete,
                  class: `mst-info-item2${
                    this.state.selectedRowKeys.length ? " message-active" : ""
                  }`
                }}
              />
            </div>
            <ConfigProvider locale={zhCN}>
              <Table
                pagination={false}
                rowSelection={rowSelection}
                columns={this.state.admin ? adminColumns : columns}
                dataSource={data}
                // onChange={this.tableChange}
              />
            </ConfigProvider>
            <div className="mst-pagination">
              <div
                className={`mstp-operate${
                  this.state.admin ? " visibility" : ""
                }`}
              >
                <Checkbox
                  indeterminate={
                    selectedRowKeys.length &&
                    selectedRowKeys.length !== data.length
                      ? true
                      : false
                  }
                  checked={
                    data.length && data.length === selectedRowKeys.length
                  }
                  onChange={this.checkboxChange}
                />
                <ButtonComponent
                  {...{
                    txt: "删除",
                    fn: this.delete,
                    class: `mstp-operate-del${
                      this.state.selectedRowKeys.length ? " message-active" : ""
                    }`
                  }}
                />
                <ButtonComponent
                  {...{
                    txt: "标记已读",
                    fn: () => {
                      this.markRead("已读");
                    },
                    class: `mstp-operate-del${
                      this.state.selectedRowKeys.length ? " message-active" : ""
                    }`
                  }}
                />
                <ButtonComponent
                  {...{
                    txt: "标记未读",
                    fn: () => {
                      this.markRead("未读");
                    },
                    class: `mstp-operate-del${
                      this.state.selectedRowKeys.length ? " message-active" : ""
                    }`
                  }}
                />
              </div>
              <ConfigProvider locale={zhCN}>
                <Pagination
                  size="small"
                  total={count}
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
