import React, { Component } from 'react';
import {
  Input,
  Table,
  Checkbox,
  ConfigProvider,
  message,
  Popconfirm,
  Tooltip,
  Icon,
} from 'antd';
import locale from 'antd/lib/locale-provider/zh_CN';
import 'moment/locale/zh-cn';
import EditProjectName from '../common/EditProjectName';
import {
  handleFetchGet,
  handleFetchPatch,
  handleFetchPostJson,
} from '../../request/request';
import { history } from '../../App';
import api from '../../fetch/fetch';
import '../../style/itemWrapCommon';
import '../../style/drawProject';

let timer = null;
const columns = [
  {
    title: '项目编号',
    dataIndex: 'plot_project_id',
    sorter: true,
  },
  {
    title: '项目名称',
    dataIndex: 'plot_project_name',
  },
  {
    title: '应用名称',
    dataIndex: 'plot_name',
  },
  {
    title: '所属类别',
    dataIndex: 'plot_class',
  },
  {
    title: '创建时间',
    dataIndex: 'plot_project_starttime',
    sorter: true,
  },
  {
    title: <span>状态</span>,
    dataIndex: 'plot_project_state',
  },
];
// 成功失败状态
const status = {
  failed: <span className="fail-color">失败</span>,
  ongoing: <span className="ongoing">进行中</span>,
  successed: '完成',
};

class DrawProject extends Component {
  state = {
    selectedRowKeys: [], //keys
    total: 0, //总数
    page: 1, // 页数
    pageSize: 10, // 每页的个数
    checked: false, //删除
    loading: false, //加载
    order: null,
    field: null,
    sort: false,
    data: [], //表格数据
    nodata: false, //无数据状态
    searchValue: '',

    project_id: '',
    old_name: '',
    new_name: '',
    modalVisible: false,
  };

  componentDidMount() {
    this.plotprojectFn();
  }

  componentWillUnmount() {
    clearTimeout(timer);
  }

  // 绘图项目
  plotprojectFn = () => {
    let query;
    this.setState({
      loading: true,
    });
    const { page, sort, order, field, pageSize, searchValue } = this.state;
    query = sort ? `&order_regulation=${order}&order_fields=${field}` : '';
    query = `page=${page}&page_size=${pageSize}${query}&app_name=${
      searchValue ? searchValue : null
    }`;
    handleFetchGet(`${api.plotproject}?${query}`).then((res) => {
      if (res.status === 200) {
        let data = [];
        res.data.results.forEach((val, index) => {
          data.push({
            key: val.plot_project_id,
            plot_project_id: (
              <span
                onClick={() => this.rowCell(val, index)}
                className="plot-project-id"
              >
                {val.plot_project_id}
              </span>
            ),
            plot_project_name: (
              <span className="table-project-name">
                <span>{val.plot_project_name}</span>
                <Tooltip title="修改名称">
                  <Icon
                    type="edit"
                    className="project-name-icon"
                    onClick={() => this.showNameModal(val)}
                  />
                </Tooltip>
              </span>
            ),
            plot_name: val.plot_type.plot_name,
            plot_class: val.plot_type.plot_class,
            plot_project_endtime: val.plot_project_endtime,
            plot_project_state: status[val.plot_project_state],
            plot_project_starttime: val.plot_project_starttime,
          });
        });

        this.setState({
          data: data,
          checked: false,
          loading: false,
          selectedRowKeys: [],
          total: res.data.count,
          selectData: res.data.results,
          nodata: data.length ? false : true,
        });
      } else {
        message.error('获取数据失败');
      }
    });
  };

  // 编辑项目名称接口
  getProjectName = (projectName) => {
    handleFetchPostJson(api.edit_plotproname, {
      new_name: projectName,
      project_id: this.state.project_id,
    }).then(({ data }) => {
      if (data.code === 2000) {
        this.plotprojectFn();
      }
      message.success(data.message);
    });
  };

  plotProjectSearch = (e) => {
    this.setState(
      {
        page: 1,
        pageSize: 10,
        searchValue: e.target.value,
      },
      () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          this.plotprojectFn();
        }, 1000);
      }
    );
  };

  // selectedRowKeys
  onSelectChange = (selectedRowKeys) => {
    this.setState({
      selectedRowKeys: selectedRowKeys,
      checked: selectedRowKeys.length ? true : false,
    });
  };

  // 排序
  handleTableChange = (pagination, filters, sorter) => {
    this.setState(
      {
        order: sorter.order,
        field: sorter.field,
        page: pagination.current,
        pageSize: pagination.pageSize,
        sort: sorter.order ? true : false,
      },
      () => {
        this.plotprojectFn();
      }
    );
  };

  // 选中checkbox
  checkedFn = (e) => {
    this.setState({
      checked: e.target.checked,
      selectedRowKeys: e.target.checked
        ? this.state.data.map((item) => item.key)
        : [],
    });
  };

  // 删除项目
  delete = () => {
    if (!this.state.selectedRowKeys.length) return;
    this.setState({
      loading: true,
    });
    let params = {
      del_project_id_list: this.state.selectedRowKeys,
    };
    handleFetchPatch(api.delplotproject, params).then((res) => {
      if (res.data.code === 2000) {
        this.plotprojectFn();
      } else {
        message.error('删除失败');
      }
    });
  };

  // 单元格事件
  rowCell = (val) => {
    history.push({
      pathname: '/project/projectList/detail',
      state: {
        type: 'plot',
        project_id: val.plot_project_id,
        project_state: val.plot_project_state,
        en_name: val.plot_type.plot_en_name,
      },
    });
  };

  // 显示编辑项目名称
  showNameModal = ({ plot_project_id, plot_project_name }) => {
    this.setState({
      modalVisible: true,
      project_id: plot_project_id,
      old_name: plot_project_name || '',
    });
  };

  // 编辑项目名称
  editProjectName = (type, value) => {
    this.setState({
      modalVisible: false,
    });
    if (type === 'ok') {
      this.getProjectName(value);
    }
  };

  render() {
    const {
      data,
      loading,
      total,
      selectedRowKeys,
      checked,
      nodata,
      modalVisible,
      old_name,
    } = this.state;

    const rowSelection = {
      onChange: this.onSelectChange,
      selectedRowKeys: selectedRowKeys,
    };

    return (
      <div className="draw-project-wrap" style={{ height: '100%' }}>
        <div className="draw-project item-wrap-common">
          <div className="top">
            <div className="title">
              <span className="title-item1">项目列表</span>
              <span className="title-item2">/</span>
              <span className="title-item3">云图汇</span>
            </div>
            <div className="search">
              <img
                alt="搜索icon"
                className="search-item1"
                src={require('../../image/search_icon.png')}
              />
              <Input
                allowClear={true}
                className="search-item2"
                onChange={this.plotProjectSearch}
                onPressEnter={this.plotProjectSearch}
              />
              <div className="search-item3">搜索</div>
            </div>
          </div>
          <div className="content">
            <ConfigProvider locale={locale}>
              <Table
                rowSelection={rowSelection}
                columns={columns}
                dataSource={data}
                loading={loading}
                onChange={this.handleTableChange}
                pagination={{
                  total: total,
                  showSizeChanger: true,
                  showQuickJumper: true,
                  showTotal: (total, range) => {
                    return '共有 ' + total + ' 条，每页 ' + range[1] + ' 条';
                  },
                }}
                className={`${data.length ? ' show' : ' hide'}`}
              />
            </ConfigProvider>
            <div className={`delete${data.length ? ' show-flex' : ' hide'}`}>
              <Checkbox
                className="delete-item1"
                indeterminate={
                  data.length !== selectedRowKeys.length &&
                  selectedRowKeys.length !== 0
                }
                checked={data.length === selectedRowKeys.length}
                onChange={this.checkedFn}
              />
              <Popconfirm
                title="确定删除吗"
                okText="确定"
                cancelText="取消"
                onConfirm={this.delete}
                disabled={checked ? false : true}
              >
                <div
                  className={`delete-item2${
                    checked ? ' delete-item2--acitve' : ' delete-item2--gray'
                  }`}
                >
                  删除
                </div>
              </Popconfirm>
            </div>
            <div className={`nodata${nodata ? ' show-flex' : ' hide'}`}>
              <div className="nodata-item">
                <img
                  alt="暂无数据"
                  className="nodata-item-img"
                  src={require('../../image/draw-tool.png')}
                />
                <div className="nodata-item-txt">暂无记录</div>
              </div>
            </div>
          </div>
        </div>
        {modalVisible ? (
          <EditProjectName
            value={old_name}
            callback={this.editProjectName}
            originDisabled={true}
          />
        ) : null}
      </div>
    );
  }
}

export default DrawProject;
