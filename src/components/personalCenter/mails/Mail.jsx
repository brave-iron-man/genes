import React, { Component } from "react";
import { Table, ConfigProvider, Pagination, Checkbox } from "antd";
import zhCN from "antd/es/locale/zh_CN";
import BreadcrumbOwn from "../../common/BreadcrumbOwn";
import { history } from "../../../App";
import "../../../style/mail";
const breadcrumb = ["消息中心", "站内信"];
const ButtonComponent = props => {
  return (
    <div onClick={props.fn} className={props.class}>
      {props.txt}
    </div>
  );
};
export default class Mail extends Component {
  state = {
    data: [],
    page: 1, // 当前页
    total: 200,
    pageSize: 10, // 每页条数
    selectedRowKeys: [] // 选中的keys
  };
  columns = [
    {
      title: "theme",
      dataIndex: "theme",
      sorter: true
    },
    {
      title: "time",
      dataIndex: "time",
      sorter: true
    },
    {
      title: "type",
      dataIndex: "type",
      sorter: true
    }
  ];

  async componentDidMount() {
    this.setState({
      data: [
        {
          key: "1",
          theme: (
            <span onClick={this.goDetail} className="ms-cell ms-read">
              table
            </span>
          ),
          time: "2019.11.22",
          type: "广告"
        },
        {
          key: "2",
          theme: (
            <span onClick={this.goDetail} className="ms-cell ms-unread ">
              table2
            </span>
          ),
          time: "2019.11.22",
          type: "工具"
        }
      ]
    });
  }

  // 表格change
  tableChange = (pagination, filters, sorter) => {
    console.log(sorter);
  };
  // 去详情页
  goDetail = () => {
    history.push("/backend/mailWrap/mailDetail");
  };

  // 分页
  onPaginationChange = (page, pageSize) => {
    this.setState({
      page: page,
      pageSize: pageSize
    });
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
    let data = [...this.state.data];
    let keys = [...this.state.selectedRowKeys];
    keys.forEach((item, i) => {
      for (let j = 0; j < data.length; j++) {
        if (data[j].key === item) {
          data.splice(j, 1);
          --j;
        }
      }
    });
    this.setState({
      data: data,
      selectedRowKeys: []
    });
  };
  // 标记已读
  markRead = () => {};
  // 标记未读
  markUnread = () => {};
  render() {
    const { pageSize, total, selectedRowKeys, data } = this.state;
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
            <div class="ms-table-info">
              <ButtonComponent
                {...{
                  fn: () => {
                    history.push({
                      pathname: "/backend/mailWrap/feedback"
                    });
                  },
                  txt: "发送信息",
                  class: "mst-info-item1"
                }}
              />
              <ButtonComponent
                {...{
                  txt: "删除",
                  fn: this.delete,
                  class: `mst-info-item2${
                    this.state.selectedRowKeys.length ? " mst-info-active" : ""
                  }`
                }}
              />
            </div>
            <ConfigProvider locale={zhCN}>
              <Table
                pagination={false}
                rowSelection={rowSelection}
                columns={this.columns}
                dataSource={data}
                onChange={this.tableChange}
              />
            </ConfigProvider>
            <div className="mst-pagination">
              <div className="mstp-operate">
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
                      this.state.selectedRowKeys.length
                        ? " mstp-operate-active"
                        : ""
                    }`
                  }}
                />
                <ButtonComponent
                  {...{
                    txt: "标记已读",
                    fn: this.markRead,
                    class: `mstp-operate-del${
                      this.state.selectedRowKeys.length
                        ? " mstp-operate-active"
                        : ""
                    }`
                  }}
                />
                <ButtonComponent
                  {...{
                    txt: "标记未读",
                    fn: this.markUnread,
                    class: `mstp-operate-del${
                      this.state.selectedRowKeys.length
                        ? " mstp-operate-active"
                        : ""
                    }`
                  }}
                />
              </div>
              <ConfigProvider locale={zhCN}>
                <Pagination
                  size="small"
                  total={total}
                  // showSizeChanger
                  showQuickJumper
                  pageSize={pageSize}
                  // onChange={this.onPaginationChange}
                  showTotal={count => `共 ${count} 条`}
                  onShowSizeChange={this.onShowSizeChange}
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
