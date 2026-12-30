$(function () {
	'use strict';
	var vendorid, catid, expensetypeid, salespersonid;
	var expandedRow, detail_data;
	var jsoninfo = {};
	var stockItems = new Array();
	$('.copyright-yr').html((new Date()).getFullYear());
	initializeForm();
	function initializeForm() {
		try {
			var statusObj = {};
			jsoninfo["Login"] = {MerchantId:merchantinfo.mid,AccessToken:merchantinfo.oauth};
			var listOfVendor = getAllVendorReq(statusObj, processCallBack);
			var listOfCategory = getAllCategoryReq(statusObj, processCallBack);
			var listOfExpenseType = getAllExpenseTypeReq(jsoninfo, statusObj, processCallBack, false);
		}
		catch (err) { alert(err.message); }
	}
	
	function processCallBack(response, apiAction, statusObj, item) {
		switch (apiAction)
		{
			case "getallvendor":
				if (statusObj.status === "success") {				
					var $dropdown = $(".dropdown-menu.vendor");
					$dropdown.empty();
					$dropdown.append("<li><a class='dropdown-toggle' data-toggle='dropdown' href='#vendorAdd'><label>Add New Vendor</label></a></li>");
					for (var i = 0; i < response.length; i++) {
						$.each(response[i], function (key, value) {
							if (key === 'VendorName') {
								$dropdown.append("<li><a class='dropdown-toggle' data-toggle='dropdown' href='#vendor"+response[i].VendorId+"'>"+value+"</a></li>");
							}
						});
					}
				}
				break;
			case "getvendorbyid":
				if (statusObj.status === "success") {
					var divVendor = document.createElement('div');
					divVendor.innerHTML = buildVendorDiv(response);
					$('.content-container').empty();
					$('.content-container').append(divVendor);
					var saleslistHtml="<ul>";
					for (var i = 0; i < response.ListOfSalesPerson.length; i++) {
						$.each(response.ListOfSalesPerson[i], function (key, value) {
							switch (key) {
								case "SalespersonId":
									saleslistHtml+="<li><a href='#salesperson"+value+"' style='display:inline-block'>";
									break;
								case "SalesPersonName":
									saleslistHtml+="<h5>"+value+"</h5></a></li>";
									break;
							}
						});
					}
					saleslistHtml+="<li><a href='#salespersonAdd'><label>Add New SalesPerson</label></a></li>";
					saleslistHtml+="</ul>";
					$('.saleslist').append(saleslistHtml);
					$('div a label').css({'cursor':'pointer','text-decoration':'underline'});
					addVendorEvent();
				}
				break;
			case "updatevendor":
				if (statusObj.status === "success") {
					getAllVendorReq(statusObj, processCallBack);
					$('#vendorform').data('formValidation').resetForm();
					showSuccessModal("Update vendor");
				}
				else
					showFailureModal("Update vendor");
				break;
			case "createvendor":
				if (statusObj.status === "success") {
					getAllVendorReq(statusObj, processCallBack);
					showSuccessModal("Create vendor");
				}
				else
					showFailureModal("Create vendor");
				break;
			case "getallcategories":
				if (statusObj.status === "success") {				
					var $dropdown = $(".dropdown-menu.category");
					$dropdown.empty();
					$dropdown.append("<li><a class='dropdown-toggle' data-toggle='dropdown' href='#categoryAdd'><label>Add New Category</label></a></li>");
					for (var i = 0; i < response.length; i++) {
						$.each(response[i], function (key, value) {
							if (key === 'CatName') {
								$dropdown.append("<li><a class='dropdown-toggle' data-toggle='dropdown' href='#category"+response[i].CatId+"'>"+value+"</a></li>");
							}
						});
					}
				}
				break;
			case "getcategorybyid":
				if (statusObj.status === "success") {
					var divCategory = document.createElement('div');
					divCategory.innerHTML = buildCategoryDiv(response);
					$('.content-container').empty();
					$('.content-container').append(divCategory);
					addCategoryEvent();
				}
				break;
			case "updatecategory":
				if (statusObj.status === "success") {
					getAllCategoryReq(statusObj, processCallBack);
					$('#categoryform').data('formValidation').resetForm();
					showSuccessModal("Update category");
				}
				else
					showFailureModal("Update category");
				break;
			case "createcategory":
				if (statusObj.status === "success") {
					getAllCategoryReq(statusObj, processCallBack);
					showSuccessModal("Create category");
				}
				else
					showFailureModal("Create category");
				break;
			case "getallcategoriesfromclover":
				if (statusObj.status === "success") {
					$('#newstockcategory').empty().append($('<option></option>').val(''));
					for (var i = 0; i < response["elements"].length; i++) {
						$.each(response["elements"][i], function (key, value) {
							if (key === 'name') {
								$('#newstockcategory').append($('<option></option>').val(response["elements"][i].id).html(value));
							}
						});
					}
					if (item !== null) {	// selected item will invoke category and label inquiry calls.
						var listOfTag = getCloverAllTagsReq(merchantinfo.mid, merchantinfo.oauth, statusObj, processCallBack, item);
					} else {
						$('#newstockcategory').selectpicker('refresh');
					}
				}
				break;
			case "getalltagsfromclover":
				if (statusObj.status === "success") {
					var select = $("#selectvendor");
					select.empty().append($('<option></option>').val(''));
					for (var i = 0; i < response["elements"].length; i++) {
						$.each(response["elements"][i], function (key, value) {
							if (key === 'name') {
								select.append($('<option></option>').val(response["elements"][i].id).html(value));
							}
						});
					}
					if (item !== null && item !== 'add-item') {	// selected item will invoke category and label inquiry calls.
						$("#itemname").val(item.ItemName);
						$("#itemprice").val(item.Price);
						$("#itemcost").val(item.Cost);
						$("#quantity").val(item.Quantity);
						$("#productcode").val(item.Code);
						$("#sku").val(item.Sku);
						$("#newstockcategory").val(item.CatId);
						$("#selectvendor").val(item.LabelId).change();
						$("#itemid").val(item.ItemId);
						$("#StockDialog").modal("show");
						$('#stock_form').formValidation({
							framework: 'bootstrap',
							excluded: ':disabled, :hidden, :not(:visible)',
							feedbackIcons: {
								valid: 'glyphicon glyphicon-ok',
								invalid: 'glyphicon glyphicon-remove',
								validating: 'glyphicon glyphicon-refresh'
							},
							trigger: 'blur',
							fields: {
								itemname: {
									row: '.col-md-9',
									validators: {
										notEmpty: {
											message: 'Please enter item name'
										}
									}
								},
								itemprice: {
									row: '.col-md-9',
									validators: {
										notEmpty: {
											message: 'Please enter price'
										},
										numeric: {
											message: 'The input is not a numeric value',
											thousandsSeparator: '',
											decimalSeparator: '.'
										}
									}
								},
								itemcost: {
									row: '.col-md-9',
									validators: {
										notEmpty: {
											message: 'Please enter cost'
										},
										numeric: {
											message: 'The input is not a numeric value',
											thousandsSeparator: '',
											decimalSeparator: '.'
										}
									}
								},
								quantity: {
									row: '.col-md-9',
									validators: {
										notEmpty: {
											message: 'Please enter quantity'
										},
										integer: {
											message: 'The input is not valid'
										}
									}
								},/*
								stockcategory: {
									row: '.col-md-9',
									validators: {
										notEmpty: {
											message: 'Please select category'
										}
									}
								},
								selectvendor: {
									row: '.col-md-9',
									validators: {
										notEmpty: {
											message: 'Please select label'
										}
									}
								}*/
							}
						})
						.on('err.field.fv', function(e) {
						
						})
						.on('success.form.fv', function (e) {
							e.preventDefault();
							showConfirmModal('update', 'stock');
						});
					}
				}
				break;
			case "searchstock":
				$('#StockDialog').remove();
				if (statusObj.status === "success") {
					if (!$.isEmptyObject(response))
					{
						var theadHtml = '<tr><th>Clover Id</th><th>Date</th><th>Name</th><th>Category</th><th>Vendor</th>'+
						'<th class="number">Price</th><th class="number">Cost</th><th class="number">Quantity</th><th>Product Code</th><th>Modified</th></tr>';
						theadHtml += '<tr class="bg-primary searchstocknote"><td colspan="10">select a specific row from table to edit</td></tr>';
						var tbodyHtml='';
						var totalquant=0;
						stockItems.length = 0;
						if (response._listOfInventory.length>0)
						{
							var date = dateFromString($('#StockRecordDate').val());
							for (var i = 0; i < response._listOfInventory.length; i++) {
								const modifiedDate = new Date(+response._listOfInventory[i].ModifiedTime);
								totalquant+=parseInt(response._listOfInventory[i].Quantity);
								tbodyHtml += '<tr class="rows"><td>'+response._listOfInventory[i].Id+'</td><td>'+date.toLocaleDateString()+'</td><td>'+response._listOfInventory[i].Name+'</td><td>'+(response._listOfInventory[i].CategoryName?response._listOfInventory[i].CategoryName:'');
								tbodyHtml += '</td><td>'+(response._listOfInventory[i].LabelName?response._listOfInventory[i].LabelName:'')+'</td>';
								tbodyHtml += '<td>'+response._listOfInventory[i].Price/100+'</td><td>'+response._listOfInventory[i].Cost/100+'</td><td>'+response._listOfInventory[i].Quantity+'</td><td>'+response._listOfInventory[i].Code+'</td>';
								tbodyHtml += '<td>'+modifiedDate.toLocaleString()+'</td><input type="hidden" name="itemid" value="'+response._listOfInventory[i].Id+'" /></tr>';
								stockItems.push({"ItemId":response._listOfInventory[i].Id,"ItemName":response._listOfInventory[i].Name,"CatId":response._listOfInventory[i].CategoryId,"LabelId":response._listOfInventory[i].LabelId,
								"Price":response._listOfInventory[i].Price/100,"Cost":response._listOfInventory[i].Cost/100,"Quantity":response._listOfInventory[i].Quantity,"Code":response._listOfInventory[i].Code,"Sku":response._listOfInventory[i].Sku});
							}							
							
							$('#tblInstantStock thead').empty().append(theadHtml);
							$('#tblInstantStock tbody').empty().append(tbodyHtml);
							$('table').tablesort().data('tablesort');
							
							$('thead th.number').data('sortBy', function(th, td, sorter) {
								return parseFloat(td.text().replace('$',''), 10);
							});
							var totalHtml = '<div class="col-md-3 col-lg-3 text-left bg-info"><b>Record Count: '+response._listOfInventory.length+'</b></div><div class="col-md-9 col-lg-9 text-left bg-info"><b>Total Quantity:&nbsp;<span class="invtotal">'+totalquant+'</span></b></div>';
							$('.totalstockcountrow').empty().append(totalHtml);
							$('#tblInstantStock').SetEditable();
							$("#tblInstantStock").unbind('click'); // prevent below click event from being fired for multiple times
							$("#tblInstantStock").on('click', 'tr', function(e) {
								let target = $(e.target);
								if (!target.is('td') || target[0].innerText === 'select a specific row from table to edit')
									return;
								var itemId = $(this).find('input[name="itemid"]').val();
								var modalStock = buildStockModal();
								$(document.body).append(modalStock);
								var selectedItem = stockItems.find(x=>x.ItemId===itemId);
								var listOfCategory = getCloverAllCategory(merchantinfo.mid, merchantinfo.oauth, statusObj, processCallBack, selectedItem);
								$('#action').text('Edit');
							});
						}
						else
						{
							$('#tblInstantStock thead').empty();
							$('#tblInstantStock tbody').empty();
							$('.totalstockcountrow').empty();
							$('#tblInstantStock tbody').append('<tr><td colspan="8"><div class="alert alert-danger text-center">No Record Found</div></td></tr>');
						}
					}
					else
					{
						$('#tblInstantStock thead').empty();
						$('#tblInstantStock tbody').empty();
						$('.totalstockcountrow').empty();
						$('#tblInstantStock tbody').append('<tr><td colspan="8"><div class="alert alert-danger text-center">No Record Found</div></td></tr>');
					}
				}
				else
				{
					$('#tblInstantStock thead').empty();
					$('#tblInstantStock tbody').empty();
					$('.totalstockcountrow').empty();
					$('#tblInstantStock tbody').append('<tr><td colspan="8"><div class="alert alert-danger text-center">No Record Found</div></td></tr>');
				}
				$('.instantstockpanel').show();
				var etc = $('#tblInstantStock').elementToCSV();
				break;
			case "updatecloverinventorybyid":
				if (statusObj.status === "success") {
					showSuccessModal("Update Item");
					$('#successButton').on('click', function() {
						submitEvent('search', 'stock');
						$('.searchstock').prop("disabled", false);
					});
				}
				else
					showFailureModal("Update Item");
				break;
			case "createcloverinventory":
				if (statusObj.status === "success") {					
					showSuccessModal("Add Item");
					$('#successButton').on('click', function() {
						if ($('#SrchTerm').length > 0 && $('#SrchTerm').val() !== '')
							submitEvent('search', 'stock');
						$('.searchstock').prop("disabled", false);
					});
				}
				else
					showFailureModal("Add Item");
				break;
			case "calculateinventory":
				$('#stock_eval_form').data('formValidation').resetForm();
				if (statusObj.status === "success") {
					if (!$.isEmptyObject(response))
					{						
						var theadHtml = '<tr><th>Name</th><th>Category</th><th>Vendor</th><th>Last Record Date</th>'+
						'<th>Current Date</th><th class="number">Current Price</th><th class="number">Current Cost</th><th class="number">Current Quantity</th><th class="number">Absolute Change</th><th class="number">Percentage Change</th></tr>';
						var tbodyHtml='';
						var totalquant=0;
						for (var i = 0; i < response.length; i++) {
							var recdate = dateFromString(response[i].RecordDate);
							var currdate = dateFromString(response[i].CurrentDate);
							var percent=0, quantchange=0;
							totalquant+=parseInt(response[i].Quantity);
							if (response[i].PercentageChange > 0 || response[i].PercentageChange < 0)
							{
								quantchange = response[i].AbsoluteChange * (-1);
								percent = response[i].PercentageChange * (-1);
							}
							if (quantchange > 0)
								quantchange = '+'+quantchange;
							if (percent > 0)
								percent = '+'+percent;
							tbodyHtml += '<tr><td>'+response[i].Name+'</td><td>'+response[i].CatName+'</td><td>'+response[i].VendorName+'</td>';
							tbodyHtml += '<td>'+recdate.toLocaleDateString()+'</td><td>'+currdate.toLocaleDateString()+'</td><td>$'+response[i].Price/100+'</td>';
							tbodyHtml += '<td>$'+response[i].Cost/100+'</td><td>'+response[i].Quantity+'</td><td>'+quantchange+'</td>';
							tbodyHtml += '<td>'+percent+'%</td></tr>';
						}
						
						$('#tblStock tbody').empty().append(tbodyHtml);
						$('#tblStock thead').empty().append(theadHtml);
						
						$('table').tablesort().data('tablesort');
						
						$('thead th.number').data('sortBy', function(th, td, sorter) {
							return parseFloat(td.text().replace('$','').replace('%','').replace('+',''), 10);
						});
						var totalHtml = '<div class="col-md-3 col-lg-3 text-left bg-info"><b>Record Count: '+response.length+'</b></div><div class="col-md-9 col-lg-9 text-left bg-info"><b>Total Quantity:&nbsp;<span class="invtotal">'+totalquant+'</span></b></div>';
						$('.totalcountrow').empty().append(totalHtml);
						
					}
					else
					{
						$('#tblStock thead').empty();
						$('#tblStock tbody').empty();
						$('.totalcountrow').empty();
						$('#tblStock tbody').append('<tr><td colspan="11"><div class="alert alert-danger text-center">No Record Found</div></td></tr>');
					}
				}
				else {
					$('#tblStock tbody').empty();
					$('.totalcountrow').empty();
					$('#tblStock tbody').append('<tr><td colspan="11"><div class="alert alert-danger text-center">No Record Found</div></td></tr>');
				}				
				$('.stockpanel').show();
				var etc = $('#tblStock').elementToCSV();
				break;
			case "getallexpensetypes":
				if (statusObj.status === "success") {
					var $dropdown = $(".dropdown-menu.expensetype");
					$dropdown.empty();
					$dropdown.append("<li><a class='dropdown-toggle' data-toggle='dropdown' href='#expensetypeAdd'><label>Add New Expense Type</label></a></li><li><a class='dropdown-toggle' data-toggle='dropdown' href='#expensetypeAll'><label>View All Expenses</label></a></li>");
					for (var i = 0; i < response.length; i++) {
						$.each(response[i], function (key, value) {
							if (key === 'Name') {
								$dropdown.append("<li><a class='dropdown-toggle' data-toggle='dropdown' href='#expensetype"+response[i].ExpTypeId+"'>"+value+"</a></li>");
							}
						});
					}
				}
				break;
			case "getallexpensetypesforviewexp":
				if (statusObj.status === "success") {
					for (var i = 0; i < response.length; i++) {
						$.each(response[i], function (key, value) {
							if (key === 'Name') {
								$('#allexpensetypes').append($('<option></option>').val(response[i].ExpTypeId).html(value));
							}
						});
					}
					$('#allexpensetypes').selectpicker({noneSelectedText: 'All'});
					$('#allexpensetypes').selectpicker('refresh');
				}
				break;
			case "getexpensetypebyid":
				if (statusObj.status === "success") {
					var divExpense = document.createElement('div');
					divExpense.innerHTML = buildExpenseDiv();
					$('.content-container').empty();
					$('.content-container').append(divExpense);
					$('.expensetitle').text(response.Name);
					if (!$.isEmptyObject(response.Description))
						$('.expdescription').text(' -'+response.Description);
					$('#exptypeid').val(response.ExpTypeId);
					addExpenseEvent(response.Name);
				}
				break;
			case "createexpensetype":
				if (statusObj.status === "success") {
					$('#ExpenseTypeDialog').modal('hide');
					getAllExpenseTypeReq(jsoninfo, statusObj, processCallBack, false);
					showSuccessModal("Create expense type");
				}
				else
					showFailureModal("Create expense type");
				break;
			case "getexpense":
				$('#expense_searchform').data('formValidation').resetForm();
				if (statusObj.status === "success") {
					if (!$.isEmptyObject(response))
					{
						var theadHtml = '<tr><th>Id</th><th>Type</th><th>Amount</th><th>Notes</th><th>Created</th></tr>';
						var tbodyHtml='';
						var total=0.0;
						for (var i = 0; i < response.length; i++) {
							var date = dateFromString(response[i].Created);
							total += parseFloat(response[i].Amount);
							tbodyHtml += '<tr><td>'+response[i].ExpenseId+'</td><td>'+$('.expensetitle').text()+'</td><td>'+response[i].Amount+'</td><td>'+response[i].Description+'</td><td>'+date.toLocaleDateString()+'</td></tr>';
						}
						if (response.length !== undefined && response.length > 0)
							tbodyHtml += '<tr><td colspan="2" class="bg-info"><b><span class="pull-left">Record Count: '+response.length+'</span></b><span class="pull-right"><b>Total:</b></span></td><td colspan="4" class="text-left bg-info"><b>$<span class="exptotal">'+total.toFixed(2)+'</span></b></td></tr>';
						$('#tblExpense tbody').empty();
						$('#tblExpense thead').empty();
						
						$('#tblExpense thead').append(theadHtml);
						$('#tblExpense tbody').append(tbodyHtml);
						$('#tblExpense').SetEditable();
					}
					else
					{
						$('#tblExpense thead').empty();
						$('#tblExpense tbody').empty();
						$('#tblExpense tbody').append('<tr><td colspan="6"><div class="alert alert-danger text-center">No Expense Found</div></td></tr>');
					}
				}
				else {
					$('#tblExpense tbody').empty();
					$('#tblExpense tbody').append('<tr><td colspan="6"><div class="alert alert-danger text-center">No Expense Found</div></td></tr>');
				}
				$('.expensepanel').show();
				break;
			case "getallexpenses":
				$('#viewallexpenses_form').data('formValidation').resetForm();
				if (statusObj.status === "success") {
					if (!$.isEmptyObject(response))
					{
						var theadHtml = '<tr><th>Id</th><th>Expense Type</th><th>Amount</th><th>Notes</th><th>Created</th></tr>';
						var tbodyHtml='';
						var total=0.0;
						for (var i = 0; i < response.length; i++) {
							var date = dateFromString(response[i].Created);
							total += parseFloat(response[i].Amount);
							tbodyHtml += '<tr><td>'+response[i].ExpenseId+'</td><td>'+response[i].Name+'</td><td>'+response[i].Amount+'</td><td>'+response[i].Description+'</td><td>'+date.toLocaleDateString()+'</td></tr>';
						}
						$('#tblAllExpenses thead').empty().append(theadHtml);
						$('#tblAllExpenses tbody').empty().append(tbodyHtml);
						$('#tblAllExpenses').SetEditable();						
						var etc = $('#tblAllExpenses').elementToCSV();
						$('table').tablesort().data('tablesort');
						
						$('thead th.number').data('sortBy', function(th, td, sorter) {
							return parseFloat(td.text().replace('$','').replace('%','').replace('+',''), 10);
						});
						if (response.length !== undefined && response.length > 0) {
							var totalHtml = '<div class="col-md-3 col-lg-3 text-left bg-info"><b>Record Count: '+response.length+'</b></div><div class="col-md-9 col-lg-9 text-left bg-info"><b>Total:&nbsp;<span class="exptotal">'+total.toFixed(2)+'</span></b></div>';
							$('.totalexpcountrow').empty().append(totalHtml);
						}						
					}
					else
					{
						$('#tblAllExpenses thead').empty();
						$('#tblAllExpenses tbody').empty();
						$('.totalcountrow').empty();
						$('#tblAllExpenses tbody').append('<tr><td colspan="6"><div class="alert alert-danger text-center">No Expense Found</div></td></tr>');
					}
				}
				else {
					$('#tblAllExpenses tbody').empty();
					$('.totalexpcountrow').empty();
					$('#tblAllExpenses tbody').append('<tr><td colspan="6"><div class="alert alert-danger text-center">No Expense Found</div></td></tr>');
				}
				$('.allexpensespanel').show();
				break;
			case "createexpense":
				if (statusObj.status === "success") {
					$('#ExpenseDialog').modal('hide');
					$('#expense_searchform').data('formValidation').resetForm();
					showSuccessModal("Create expense");
				}
				else
					showFailureModal("Create expense");
				break;
			case "getsalespersonbyid":
				if (statusObj.status === "success") {			
					$('#SalesPersonDialog').remove();
					var modalSalesPerson = buildSalespersonModal(response);
					$(document.body).append(modalSalesPerson);
					$("#SalesPersonDialog").modal("show");
				}
				addSalesPersonEvent();
				break;
			case "getsalespersonbyvendorid":
				if (statusObj.status === "success") {
					$('#newinvsalesperson').empty();
					for (var i = 0; i < response.length; i++) {
						$.each(response[i], function (key, value) {
							if (key === 'SalesPersonName') {
								$('#newinvsalesperson').append($('<option></option>').val(response[i].SalespersonId).html(value));
							}
						});
					}
				}
				break;
			case "updatesalesperson":
				if (statusObj.status === "success") {
					getVendorByIdReq(vendorid, statusObj, processCallBack);
					$('#salespersonform').data('formValidation').resetForm();
					showSuccessModal("Update salesperson");
				}
				else
					showFailureModal("Update salesperson");
				break;
			case "createsalesperson":
				if (statusObj.status === "success") {
					getVendorByIdReq(vendorid, statusObj, processCallBack);
					$('#salespersonform').data('formValidation').resetForm();
					showSuccessModal("Create salesperson");
				}
				else
					showFailureModal("Create salesperson");
				break;
			case "getallvendorforinvoice":
				if (statusObj.status === "success") {
					var select = $("#selectvendor");
					//select.empty();
					for (var i = 0; i < response.length; i++) {
						$.each(response[i], function (key, value) {
							if (key === 'VendorName') {
								select.append($('<option></option>').val(response[i].VendorId).html(value));
							}
						});
					}
				}
				break;
			case "getallcategoriesforinvoice":
				if (statusObj.status === "success") {
					for (var i = 0; i < response.length; i++) {
						$.each(response[i], function (key, value) {
							if (key === 'CatName') {
								$('.categorylist').append('<label class="checkbox-inline bootstrap-switch-noPad chkcat"><input type="checkbox" id="chkcat'+response[i].CatId+'">'+value+'</label><div class="col-md-offset-1 col-lg-offset-1"></div>');
							}
						});
					}
				}
				break;
			case "getallcategoriesforautoinvoice":
				if (statusObj.status === "success") {
					for (var i = 0; i < response.length; i++) {
						$.each(response[i], function (key, value) {
							if (key === 'CatName') {
								$('#newstockcategory').append($('<option></option>').val(response[i].CatId).html(value));
							}
						});
					}
					$('#newstockcategory').selectpicker('refresh');
				}
				break;
			case "getinvoices":
				$('#inv_searchform').data('formValidation').resetForm();
				if (statusObj.status === "success") {
					if (!$.isEmptyObject(response))
					{
						var theadHtml = '<tr><th>Vendor</th><th>Category</th><th>Invoice#</th><th>Check#</th><th>Amount</th><th>Salesperson</th><th>Comments</th><th>Created</th></tr>';
						var tbodyHtml='';
						var total=0.0;
						for (var i = 0; i < response.length; i++) {
							var date = dateFromString(response[i].Created);
							total += parseFloat(response[i].InvoiceAmount);
							tbodyHtml += '<tr><td>'+getVendorName(response[i].VendorId)+'</td><td>'+getCatName(response[i].CatIds)+'</td><td>'+response[i].InvoiceNumber+'</td>';
							tbodyHtml += '<td>'+response[i].CheckNumber+'</td><td>'+response[i].InvoiceAmount+'</td><td>'+response[i].SalesPersonId+'</td>';
							tbodyHtml += '<td>'+response[i].Description+'</td>';
							tbodyHtml += '<td>'+date.toLocaleDateString()+'</td><input type="hidden" name="invoicerow" value='+response[i].InvoiceId+' /></tr>';
						}
						tbodyHtml += '<tr><td colspan="2" class="text-left bg-info"><b>Record Count: '+response.length+'</b></td><td colspan="2" class="text-right bg-info"><b>Total:</b></td><td colspan="5" class="text-left bg-info"><b>$<span class="invtotal">'+total.toFixed(2)+'</span></b></td></tr>';
						$('#tblInvoice tbody').empty();
						$('#tblInvoice thead').empty();
						
						$('#tblInvoice thead').append(theadHtml);
						$('#tblInvoice tbody').append(tbodyHtml);
						$('#tblInvoice').SetEditable();
					}
					else
					{
						$('#tblInvoice thead').empty();
						$('#tblInvoice tbody').empty();
						$('#tblInvoice tbody').append('<tr><td colspan="9"><div class="alert alert-danger text-center">No Invoice Found</div></td></tr>');
					}
				}
				else {
					$('#tblInvoice tbody').empty();
					$('#tblInvoice tbody').append('<tr><td colspan="9"><div class="alert alert-danger text-center">No Invoice Found</div></td></tr>');
				}
				$('.invoicespanel').show();
				break;
			case "createinvoice":
				if (statusObj.status === "success") {
					$('#InvoiceDialog').modal('hide');
					$('#inv_searchform').data('formValidation').resetForm();
					$('#selectvendor').val('');
					showSuccessModal("Create invoice");					
				}
				else
					showFailureModal("Create invoice");
				break;
			case "createupdateinvoicedetails":
				if (statusObj.status === "success") {
					showSuccessModal("Release invoice");
				}
				else
					showFailureModal("Release invoice");
				break;
			case "getinvoicedetails":
				$('#inv_loadform').data('formValidation').resetForm();
				if (statusObj.status === "success") {
					if (!$.isEmptyObject(response))
					{
						var convertedInvoices = [];
						var tbodyHtml='';
						var total=0.0;
						for (var i = 0; i < response.length; i++) {
							var invoice_date = dateFromString(response[i].InvoiceDate).toLocaleDateString();
							var creation_date = dateFromString(response[i].Created).toLocaleDateString();
							var vendor_name = getVendorName(response[i].VendorId);
							var cat_name = getCatNameFromDropdownById(response[i].CatIds);
							total += parseFloat(response[i].InvoiceAmount);
							tbodyHtml += '<tr><td>'+invoice_date+'</td>';
							tbodyHtml += '<td>'+vendor_name+'</td><td>'+cat_name+'</td><td>'+response[i].InvoiceNumber+'</td>';
							tbodyHtml += '<td>'+response[i].CheckNumber+'</td><td>'+response[i].InvoiceAmount+'</td><td>'+response[i].SalesPersonId+'</td>';
							tbodyHtml += '<td>'+response[i].Description+'</td>';
							tbodyHtml += '<td>'+creation_date+'</td><input type="hidden" name="invoicerow" value='+response[i].InvoiceId+' /></tr>';
							convertedInvoices.push({"InvoiceId":response[i].InvoiceId,"InvoiceDate":invoice_date,"VendorName":vendor_name,"CatName":cat_name,"InvoiceNo":response[i].InvoiceNumber,"CheckNo":response[i].CheckNumber,
							"InvoiceAmount":response[i].InvoiceAmount,"Sales":response[i].SalesPersonId,"Comments":response[i].Description,"Created":creation_date,"InvoiceItems":[response[i].InvoiceItems],"Type":"IsInvoiceRecord"});
						}
						tbodyHtml += '<tr><td colspan="2" class="text-left bg-info"><b>Record Count: '+response.length+'</b></td><td colspan="2" class="text-right bg-info"><b>Total:</b></td><td colspan="6" class="text-left bg-info"><b>$<span class="invtotal">'+total.toFixed(2)+'</span></b></td></tr>';
											
						$('#tblLoadInvoice').bootstrapTable('destroy').bootstrapTable({
							showFooter: true,
							detailFormatter: detailFormatter,
							detailView: true,
							columns:
								[{
								  field: 'InvoiceDate',
								  title: 'InvoiceDate',
								  sortable: true,
								  align: 'center',
								  valign: 'middle',
								  footerFormatter: totalTextFormatter
								}, {
								  title: 'Vendor',
								  field: 'VendorName',
								  align: 'center',
								  valign: 'middle',
								  sortable: true,
								  footerFormatter: totalCountFormatter
								}, {
								  title: 'Category',
								  field: 'CatName',
								  align: 'center',
								  valign: 'middle',
								  sortable: true								  
								}, {
								  title: 'Invoice#',
								  field: 'InvoiceNo',
								  align: 'center',
								  valign: 'middle'
								}, {
								  title: 'CheckNo',
								  field: 'CheckNo',
								  align: 'center',
								  valign: 'middle'
								}, {
								  title: 'Amount',
								  field: 'InvoiceAmount',
								  align: 'center',
								  valign: 'middle',
								  sortable: true,
								  footerFormatter: totalAmountFormatter
								}, {
								  title: 'Salesperson',
								  field: 'Sales',
								  align: 'center',
								  valign: 'middle',
								  width: '20'
								}, {
								  title: 'Comments',
								  field: 'Comments',
								  align: 'center',
								  valign: 'middle'
								}, {
								  title: 'Created',
								  field: 'Created',
								  align: 'center',
								  valign: 'middle'
								},
							  {
								field: 'operate',
								title: 'Action',
								align: 'center',
								clickToSelect: false,
								formatter: operateFormatter
							  }]
						});
						$('#tblLoadInvoice').bootstrapTable('load', convertedInvoices);
						$('#tblLoadInvoice').SetEditable();						
						var $release = $('#release');
						function detailFormatter(index, row, element) {
							expandedRow = row.InvoiceId; //obtain unique invoice id
							$(element).html("<div style='width:100%;overflow-x:auto'><table id='detailTable"+expandedRow+
							"' class='table table-striped table-condensed detailTable'><thead class='invoicedetail-header'></thead></table></div>");
							//$('#detailTable'+expandedRow).bootstrapTable('load', row.InvoiceItems[0]);
							$('#detailTable'+expandedRow).bootstrapTable({
								rowStyle: rowStyle,
								data: row.InvoiceItems[0],
								search: true,
								searchAlign: 'left',
								columns: [{
									field: 'InvoiceNumber',
									align: 'center',
									title: 'Invoice#'
								}, {
								field: 'ProductCode',
								  title: 'UPC',
								  align: 'center',
								  sortable: true									  
								  }, {
									  field: 'ProductName',
									  title: 'Name',
									  align: 'center',
									  sortable: true
								  }, {
									field: 'Quantity',
									title: 'Qty',
									width: '20',
									align: 'center',
									sortable: true
								  }, {
									field: 'UnitCost',
									title: 'Cost',
									align: 'center',
									sortable: true
								  }, {
									field: 'CloverInventory.Name',
									title: 'CloverName',
									align: 'center',
									sortable: true
								  }, {
									field: 'CloverInventory.Code',
									align: 'center',
									title: 'CloverCode'
								  }, {
									field: 'CloverInventory.Cost',
									title: 'CloverCost',
									align: 'center',
									sortable: true
								  }, {
									field: 'CloverInventory.Price',
									title: 'CloverPrice',
									align: 'center',
									sortable: true
								  }, {
									field: 'CloverInventory.Quantity',
									title: 'CloverQty',
									align: 'center',
									sortable: true
								  }, {
									field: 'CloverInventory.NewQuantity',
									title: 'NewQty',
									align: 'center',
									sortable: true
								  }, {
									 field: 'ReleaseStatus',
									 align: 'center',
									 title: 'Status'
								  }, {
									field: 'ExistInClover',
									align: 'center',
									title: 'In Clover?'
								  },
								  {
									field: 'status',
									checkbox: true
								  },
								  {
									field: 'operatedetail',
									title: 'Action',
									align: 'center',
									clickToSelect: false,
									formatter: operateFormatter
								  }
								],
								checkboxHeader: true	   
							});
							$('#detailTable'+expandedRow).SetEditable();
							$('#detailTable'+expandedRow).on('check.bs.table uncheck.bs.table ' +
								'check-all.bs.table uncheck-all.bs.table', function() {
								detail_data = $('#detailTable'+expandedRow).bootstrapTable('getSelections');
								var temp = [];
								$.each(detail_data, function (index, value) {
									if($.inArray(value.ProductCode, temp) === -1) {
								        temp.push(value.ProductCode);
								    } else {
								    	alert('You selected duplicate rows with the product code: '+value.ProductCode);
										return false;
								    }
									detail_data[index].InvoiceCategory.CatName = row.CatName;
									detail_data[index].InvoiceVendor.VendorName = row.VendorName;
								});
								$release.prop('disabled', !$('#detailTable'+expandedRow).bootstrapTable('getSelections').length);
							});
							$('#detailTable'+expandedRow).on('all.bs.table', function (e, name, args) {
							});
							//var ids = getIdSelections($('#detailTable'+expandedRow));
							//alert(JSON.stringify($('#detailTable'+expandedRow).bootstrapTable('getSelections')));
						}						
						function rowStyle(row, index) {
							if (!row.ExistInClover)
								return {
									css: {
										'background-color': 'yellow',
										'font-weight': 'bold'
									}        
								};
							var grid_css = {};
							if ((parseFloat(row.UnitCost)-parseFloat(row.CloverInventory.Cost))/parseFloat(row.CloverInventory.Cost) > 0.01) {
							 grid_css = {
								css: {
									'color': 'red',
									'font-weight': 'bold'
								}        
							 };
							}
							else if ((parseFloat(row.UnitCost)-parseFloat(row.CloverInventory.Cost))/parseFloat(row.CloverInventory.Cost) < -0.01) {
							 grid_css = {
								css: {
									'color': 'steelblue',
									'font-weight': 'bold'
								}        
							 };
							}
							if (row.ReleaseStatus == "Released")
							{
								if (jQuery.isEmptyObject(grid_css))
									grid_css = {
										css: {
											'background-color': '#b7deae'
										}        
									 };
								else
									grid_css['css']['background-color']='#b7deae';								
							}								
							return grid_css;
						}
					}
					var oldRow = null;
					$('#tblLoadInvoice').on('expand-row.bs.table', function (index, row, $detail) {
						if (oldRow !== null && oldRow !== row) {$('#tblLoadInvoice').bootstrapTable('collapseRow', oldRow);}
							oldRow = row;
					});
				}
				else
				{
					$('#tblLoadInvoice thead').empty();
					$('#tblLoadInvoice tbody').empty();
					$('#tblLoadInvoice tbody').append('<tr><td colspan="10"><div class="alert alert-danger text-center">No Invoice Found</div></td></tr>');
				}
				$('.invoicespanel').show();				
				break;
			case "getrevenue":
				$('#rev_searchform').data('formValidation').resetForm();
				if (statusObj.status === "success") {
					if (!$.isEmptyObject(response))
					{
						const formatter = new Intl.NumberFormat('en-US', {
							  style: 'currency',
							  currency: 'USD'
							});
						var fromdate = dateFromString(response.fromDate);
						var todate = dateFromString(response.toDate);
						var theadHtml = '<tr><th>From Date</th><th>To Date</th><th>Count</th><th>Total</th><th>Revenue</th><th>Tax</th><th>Refund</th><th>Net</th></tr>';
						var tbodyHtml = '<tr><td>'+fromdate.toLocaleDateString()+'</td><td>'+todate.toLocaleDateString()+'</td><td>'+Intl.NumberFormat().format(response.paymentCount)+'</td>';
						tbodyHtml += '<td>'+formatter.format(response.totalAmount)+'</td><td>'+formatter.format(response.revenue)+'</td><td>'+formatter.format(response.taxAmount)+'</td><td>'+formatter.format(response.jRefund)+'</td><td>'+formatter.format(response.netAmount)+'</td></tr>';
						$('#tblRevenue tbody').empty();
						$('#tblRevenue thead').empty();
						
						$('#tblRevenue thead').append(theadHtml);
						$('#tblRevenue tbody').append(tbodyHtml);
					}
					else {
						$('#tblRevenue tbody').empty();
						$('#tblRevenue tbody').append('<tr><td colspan="8"><div class="alert alert-danger text-center">No Payment Found</div></td></tr>');
					}
				}
				else {
					$('#tblRevenue tbody').empty();
					$('#tblRevenue tbody').append('<tr><td colspan="8"><div class="alert alert-danger text-center">No Payment Found</div></td></tr>');
				}
				$('.revenuepanel').show();
				var etc = $('#tblRevenue').elementToCSV();
				break;
			case "getcash":
				$('#cash_searchform').data('formValidation').resetForm();
				if (statusObj.status === "success") {
					if (!$.isEmptyObject(response))
					{
						var theadHtml = '<tr><th>Id</th><th>Amount</th><th>Notes</th><th>Created</th></tr>';
						var tbodyHtml='';
						var total=0.0;
						for (var i = 0; i < response.length; i++) {
							var date = dateFromString(response[i].Created);
							total += parseFloat(response[i].Amount);
							tbodyHtml += '<tr><td>'+response[i].CashId+'</td><td>'+response[i].Amount+'</td><td>'+response[i].Description+'</td><td>'+date.toLocaleDateString()+'</td></tr>';
						}
						if (response.length !== undefined && response.length > 0)
							tbodyHtml += '<tr><td class="bg-info"><b><span class="pull-left">Record Count: '+response.length+'</span></b><span class="pull-right"><b>Total:</b></span></td><td colspan="4" class="text-left bg-info"><b>$<span class="cashtotal">'+total.toFixed(2)+'</span></b></td></tr>';
						$('#tblCash tbody').empty();
						$('#tblCash thead').empty();
						
						$('#tblCash thead').append(theadHtml);
						$('#tblCash tbody').append(tbodyHtml);
						$('#tblCash').SetEditable();
					}
					else
					{
						$('#tblCash thead').empty();
						$('#tblCash tbody').empty();
						$('#tblCash tbody').append('<tr><td colspan="5"><div class="alert alert-danger text-center">No Cash Record Found</div></td></tr>');
					}
				}
				else {
					$('#tblCash tbody').empty();
					$('#tblCash tbody').append('<tr><td colspan="5"><div class="alert alert-danger text-center">No Cash Record Found</div></td></tr>');
				}
				$('.cashpanel').show();
				break;	
			case "createcash":
				if (statusObj.status === "success") {
					$('#CashDialog').modal('hide');
					$('#cash_searchform').data('formValidation').resetForm();
					showSuccessModal("Create cash");
				}
				else
					showFailureModal("Create cash");
				break;
			case "buildreport":
				if (statusObj.status === "success") {
					showSuccessModal("Build report");
				}
				else
					showFailureModal("Build report");
				break;
			case "getinitialreports":
				if (statusObj.status === "success") {
					var ctx = document.getElementById('revenueChart').getContext('2d');
					var report_months = [];
					var revenues = [];
					var grossprofit = [];
					var goodscost = [];
					
					if (!$.isEmptyObject(response))
					{
						for (var i = 0; i < response.length; i++) {
							report_months.push(response[i].year+'/'+response[i].month);
							revenues.push(response[i].revenue);
							goodscost.push(response[i].goodsCost);
							grossprofit.push((parseFloat(response[i].netAmount)-parseFloat(response[i].goodsCost)).toFixed(2));
						}
						var barChartData = {
							labels: report_months,
							datasets: [{
								label: 'revenue',
								backgroundColor:'rgba(255, 99, 132, 0.2)',
								borderColor: 'rgba(255, 99, 132, 1)',
								borderWidth: 1,
								data: revenues
							}, {
								label: 'cost',
								backgroundColor:'rgba(54, 162, 235, 0.2)',
								borderColor: 'rgba(54, 162, 235, 1)',
								borderWidth: 1,
								data: goodscost
							}, {
								label: 'gross profit',
								backgroundColor:'rgba(255, 206, 86, 0.2)',
								borderColor: 'rgba(255, 206, 86, 1)',
								borderWidth: 1,
								data: grossprofit
							}]
						};
						/*backgroundColor: [
										'rgba(255, 99, 132, 0.2)',
										'rgba(54, 162, 235, 0.2)',
										'rgba(255, 206, 86, 0.2)',
										'rgba(75, 192, 192, 0.2)',
										'rgba(153, 102, 255, 0.2)',
										'rgba(255, 159, 64, 0.2)',
										'rgba(201, 203, 207, 0.2)'
									],
									borderColor: [
										'rgba(255, 99, 132, 1)',
										'rgba(54, 162, 235, 1)',
										'rgba(255, 206, 86, 1)',
										'rgba(75, 192, 192, 1)',
										'rgba(153, 102, 255, 1)',
										'rgba(255, 159, 64, 1)',
										'rgb(201, 203, 207)'
									]*/
						new Chart(ctx, {
							type: 'bar',
							data: barChartData,
							options: {
								responsive: true,
								maintainAspectRatio: false,
								title: {
									display:true,
									text: ['Monthly Sales Report','(click each stacked bar to view daily report)',
										'(panning/zooming can be done via the mouse or with a finger)']
								},
								tooltips: {
									mode: 'index',
									intersect: false,
									callbacks: {
			                           label: function (tooltipItems, data) {
			                               return data.datasets[tooltipItems.datasetIndex].label +': $' + tooltipItems.yLabel;
			                           }
									}
								},
								scales: {
									xAxes: [{
										barPercentage: 0.6,
										/*barThickness: 12,
							            maxBarThickness: 14,
							            minBarLength: 2,*/
										stacked: true
									}],
									yAxes: [{
										stacked: true,
										ticks: {
											beginAtZero: true
										}
									}]
								},
								onClick: function (e,item) {
									if (this.getElementsAtEvent(e)[0] !== undefined) {
				                        var activePointLabel = this.getElementsAtEvent(e)[0]._model.label;
				                        submitEvent("view", "dailyreport", activePointLabel);
									}
			                    },
								onHover: function(e,a) {
									$("#revenueChart").css("cursor", a[0] ? "pointer" : "default");
								},
								plugins: {
									zoom: {
										// Container for pan options
										pan: {
											// Boolean to enable panning
											enabled: true,

											// Panning directions. Remove the appropriate direction to disable 
											// Eg. 'y' would only allow panning in the y direction
											mode: 'x'
										},

										// Container for zoom options
										zoom: {
											// Boolean to enable zooming
											enabled: true,

											// Zooming directions. Remove the appropriate direction to disable 
											// Eg. 'y' would only allow zooming in the y direction
											mode: 'x',
										}
									}
								}
							}
						});
					}
					else {
						ctx.font = "20px Arial";
						ctx.fillStyle = "red";
						ctx.textAlign = "center";
						ctx.fillText("No Record Found", ctx.canvas.width/2, ctx.canvas.height/4);
						$('#reportchart').height(80);
					}					
				}
				break;
			case "getdailyreport":
				if (statusObj.status === "success") {
					$('.dailyReportChartWrapper').show();
					$('#dailyReportChart').remove(); // this is my <canvas> element
					$('.dailyReportChartWrapper').append('<canvas id="dailyReportChart"><canvas>');
					var ctx = document.getElementById('dailyReportChart').getContext('2d');
					var report_months = [];
					var revenues = [];
					var grossprofit = [];
					var goodscost = [];
					
					if (!$.isEmptyObject(response))
					{
						var month_year;
						for (var i = 0; i < response.length; i++) {
							month_year = ("0" + response[i].month).slice(-2)+'/'+response[i].year;
							report_months.push(("0" + response[i].month).slice(-2)+'/'+("0" + response[i].day).slice(-2)+'/'+response[i].year);
							revenues.push(response[i].revenue);
							goodscost.push(response[i].goodsCost);
							grossprofit.push((parseFloat(response[i].netAmount)-parseFloat(response[i].goodsCost)).toFixed(2));
						}
						var barChartData = {
							labels: report_months,
							datasets: [{
								label: 'revenue',
								backgroundColor:'rgba(255, 99, 132, 0.2)',
								borderColor: 'rgba(255, 99, 132, 1)',
								borderWidth: 1,
								data: revenues
							}, {
								label: 'cost',
								backgroundColor:'rgba(54, 162, 235, 0.2)',
								borderColor: 'rgba(54, 162, 235, 1)',
								borderWidth: 1,
								data: goodscost
							}, {
								label: 'gross profit',
								backgroundColor:'rgba(255, 206, 86, 0.2)',
								borderColor: 'rgba(255, 206, 86, 1)',
								borderWidth: 1,
								data: grossprofit
							}]
						};
						var dailyRevenueChart = new Chart(ctx, {
							type: 'bar',
							data: barChartData,
							options: {
								responsive: true,
								maintainAspectRatio: false,
								title: {
									display:true,
									text: 'Daily Sales Report for '+month_year
								},
								tooltips: {
									mode: 'index',
									intersect: false,
									callbacks: {
				                           label: function (tooltipItems, data) {
				                               return data.datasets[tooltipItems.datasetIndex].label +': $' + tooltipItems.yLabel;
				                           }
										}
								},
								scales: {
									xAxes: [{
										barPercentage: 0.6,
										stacked: true
									}],
									yAxes: [{
										stacked: true,
										ticks: {
											beginAtZero: true
										}
									}]
								},
								plugins: {
									zoom: {
										// Container for pan options
										pan: {
											// Boolean to enable panning
											enabled: true,

											// Panning directions. Remove the appropriate direction to disable 
											// Eg. 'y' would only allow panning in the y direction
											mode: 'x'
										},

										// Container for zoom options
										zoom: {
											// Boolean to enable zooming
											enabled: true,

											// Zooming directions. Remove the appropriate direction to disable 
											// Eg. 'y' would only allow zooming in the y direction
											mode: 'x',
										}
									}
								}
							}
						});
					}
					else {
						ctx.font = "20px Arial";
						ctx.fillStyle = "red";
						ctx.textAlign = "center";
						ctx.fillText("No Record Found", ctx.canvas.width/2, ctx.canvas.height/4);
						$('#reportchart').height(580);
					}
				}
				break;
			case "getoldreport":
				$('#report_searchform').data('formValidation').resetForm();
				if (statusObj.status === "success") {
					if (!$.isEmptyObject(response.Summary))
					{
						const formatter = new Intl.NumberFormat('en-US', {
							  style: 'currency',
							  currency: 'USD'
							});
						var fromdate = dateFromString(response.Summary.fromDate);
						var todate = dateFromString(response.Summary.toDate);
						var theadHtml = '<tr><th>Item</th><th>Value</th></tr>';
						var tbodyHtml = '';
						var tbodyHtml = '<tr><td scope="row" width="30%"><b>From Date:</b></td><td>'+fromdate.toLocaleDateString()+'</td></tr>';
						tbodyHtml += '<tr><td scope="row" width="30%"><b>To Date:</b></td></td><td>'+todate.toLocaleDateString()+'</td></tr>';
						tbodyHtml += '<tr><td scope="row" width="30%"><b>Gross Payments:</b></td><td>'+formatter.format(response.Summary.grossTotal)+'</td></tr>';
						tbodyHtml += '<tr><td scope="row" width="30%"><b>Payments Count:</b></td><td>'+Intl.NumberFormat().format(response.Summary.paymentCount)+'</td></tr>';
						tbodyHtml += '<tr><td scope="row" width="30%"><b>Revenue:</b></td><td>'+formatter.format(response.Summary.revenue)+'</td></tr>';
						tbodyHtml += '<tr><td scope="row" width="30%"><b>Tax Amount:</b></td><td>'+formatter.format(response.Summary.taxAmount)+'</td></tr>';
						if (merchantinfo.mid === 'SRVJN424PT2C1') {
							tbodyHtml += '<tr><td scope="row" width="30%"><b>Refund:</b></td><td>'+formatter.format(response.Summary.refundAmount)+'</td></tr>';
							tbodyHtml += '<tr><td scope="row" width="30%"><b>Refund Count:</b></td><td>'+Intl.NumberFormat().format(response.Summary.refundCount)+'</td></tr>';
							tbodyHtml += '<tr><td scope="row" width="30%"><b>JRefund:</b></td><td>'+formatter.format(response.Summary.jRefundAmount)+'</td></tr>';
							tbodyHtml += '<tr><td scope="row" width="30%"><b>JRefund Count:</b></td><td>'+Intl.NumberFormat().format(response.Summary.jRefundCount)+'</td></tr>';
						}
						else
						{
							tbodyHtml += '<tr><td scope="row" width="30%"><b>Refund:</b></td><td>'+formatter.format(response.Summary.jRefundAmount)+'</td></tr>';
							tbodyHtml += '<tr><td scope="row" width="30%"><b>Refund Count:</b></td><td>'+Intl.NumberFormat().format(response.Summary.jRefundCount)+'</td></tr>';
						}
						if (response.Summary.posCashTotal !== null && response.Summary.posCashTotal !== undefined) {
							var posCash = parseFloat(response.Summary.posCashTotal || 0);
							var posCard = parseFloat(response.Summary.posCardTotal || 0);
							tbodyHtml += '<tr><td scope="row" width="30%"><b>POS Total Sales:</b></td><td>'+formatter.format(posCash + posCard)+'</td></tr>';
							tbodyHtml += '<tr><td scope="row" width="30%"><b>POS Cash:</b></td><td>'+formatter.format(posCash)+'</td></tr>';
							tbodyHtml += '<tr><td scope="row" width="30%"><b>POS Card:</b></td><td>'+formatter.format(posCard)+'</td></tr>';
							tbodyHtml += '<tr><td scope="row" width="30%"><b>Retail Product Sales:</b></td><td>'+formatter.format(response.Summary.posRetailTotal || 0)+'</td></tr>';
							tbodyHtml += '<tr><td scope="row" width="30%"><b>Tips:</b></td><td>'+formatter.format(response.Summary.posTipTotal || 0)+'</td></tr>';
						}
						tbodyHtml += '<tr><td scope="row" width="30%"><b>Net Amount:</b></td><td>'+formatter.format(response.Summary.netAmount)+'</td></tr>';
						if (merchantinfo.mid === 'N3SFDS82P9J81')
							tbodyHtml += '<tr><td scope="row" width="30%"><b>Cash:</b></td><td>'+formatter.format(response.CashTotal.Amount)+'</td></tr>';
						tbodyHtml += '<tr><td scope="row" width="30%"><b>Goods Cost:</b></td><td>'+formatter.format(response.Summary.goodsCost)+'</td></tr>';
						tbodyHtml += '<tr><td scope="row" width="30%"><b>GP %:</b></td><td>'+((parseFloat(response.Summary.revenue)-parseFloat(response.Summary.goodsCost))/parseFloat(response.Summary.revenue)*100).toFixed(2)+'%</td></tr>';						
						tbodyHtml += '<tr><td scope="row" width="30%"><b>Expenses:</b></td><td>'+formatter.format(response.Expenses.Amount)+'</td></tr>';
						var netincome = 0;
						if (merchantinfo.mid === 'SRVJN424PT2C1') {	
							netincome = (parseFloat(response.Summary.netAmount)+parseFloat(response.CashTotal.Amount)*0.31-parseFloat(response.Summary.goodsCost)-parseFloat(response.Expenses.Amount)).toFixed(2);
						}
						else
						{
							netincome = (parseFloat(response.Summary.netAmount)-parseFloat(response.Summary.goodsCost)-parseFloat(response.Expenses.Amount)).toFixed(2);
						}
						tbodyHtml += '<tr><td scope="row" width="30%"><b>Net Profit:</b></td><td>'+formatter.format(netincome)+'</td></tr>';
						$('#tblReport thead').empty().append(theadHtml);
						$('#tblReport tbody').empty().append(tbodyHtml);
					}
					else {
						$('#tblReport thead').empty();
						$('#tblReport tbody').empty().append('<tr><td colspan="2"><div class="alert alert-danger text-center">No Record Found</div></td></tr>');
					}
				}
				else {
					$('#tblReport thead').empty();
					$('#tblReport tbody').empty().append('<tr><td colspan="2"><div class="alert alert-danger text-center">'+response[0].ErrorMessage+'</div></td></tr>');
				}
				$('.reportpanel').show();
				var etc = $('#tblReport').elementToCSV();
				break;	
			case "getreport":
				$('#report_searchform').data('formValidation').resetForm();
				if (statusObj.status === "success") {
					if (!$.isEmptyObject(response.Summary))
					{
						var invoices_total=0.0;
						/*if (!$.isEmptyObject(response))
						{						
							for (var i = 0; i < response["Invoices"].length; i++) {
								invoices_total += parseFloat(response["Invoices"][i].InvoiceAmount);
							}					
						}*/
						var fromdate = dateFromString(response.Summary.fromDate);
						var todate = dateFromString(response.Summary.toDate);
						var tbodyHtml = '';
						var tbodyHtml = '<tr><th scope="row" width="30%">From Date:</th><td>'+fromdate.toLocaleDateString()+'</td></tr>';
						tbodyHtml += '<tr><th scope="row" width="30%">To Date:</th><td>'+todate.toLocaleDateString()+'</td></tr>';
						tbodyHtml += '<tr><th scope="row" width="30%">Gross Payments:</th><td>$'+response.Summary.totalAmount+'</td></tr>';
						tbodyHtml += '<tr><th scope="row" width="30%">Payments Count:</th><td>'+response.Summary.paymentCount+'</td></tr>';
						tbodyHtml += '<tr><th scope="row" width="30%">Revenue:</th><td>$'+response.Summary.revenue+'</td></tr>';
						tbodyHtml += '<tr><th scope="row" width="30%">Tax Amount:</th><td>$'+response.Summary.taxAmount+'</td></tr>';
						if (merchantinfo.mid === 'SRVJN424PT2C1') {
							tbodyHtml += '<tr><th scope="row" width="30%">Refund:</th><td>$'+response.Summary.refund+'</td></tr>';
							tbodyHtml += '<tr><th scope="row" width="30%">Refund Count:</th><td>'+response.Summary.refundCount+'</td></tr>';
							tbodyHtml += '<tr><th scope="row" width="30%">JRefund:</th><td>$'+response.Summary.jRefund+'</td></tr>';
							tbodyHtml += '<tr><th scope="row" width="30%">JRefund Count:</th><td>'+response.Summary.jRefundCount+'</td></tr>';
						}
						else
						{
							tbodyHtml += '<tr><th scope="row" width="30%">Refund:</th><td>$'+response.Summary.jRefund+'</td></tr>';
							tbodyHtml += '<tr><th scope="row" width="30%">Refund Count:</th><td>'+response.Summary.jRefundCount+'</td></tr>';
						}
						tbodyHtml += '<tr><th scope="row" width="30%">Net Amount:</th><td>$'+response.Summary.netAmount+'</td></tr>';
						if (merchantinfo.mid === 'SRVJN424PT2C1')
							tbodyHtml += '<tr><th scope="row" width="30%">Cash:</th><td>$'+response.CashTotal.Amount+'</td></tr>';
						tbodyHtml += '<tr><th scope="row" width="30%">Goods Cost:</th><td>$'+response.Summary.cost+'</td></tr>';
						tbodyHtml += '<tr><th scope="row" width="30%">GP %:</th><td>'+((parseFloat(response.Summary.revenue)-parseFloat(response.Summary.cost))/parseFloat(response.Summary.revenue)*100).toFixed(2)+'%</td></tr>';
						if (merchantinfo.mid === 'SRVJN424PT2C1') {
							tbodyHtml += '<tr><th scope="row" width="30%">Expenses:</th><td>$'+response.Expenses.Amount+'</td></tr>';
							var netincome = (parseFloat(response.Summary.netAmount)+parseFloat(response.CashTotal.Amount)*0.31-parseFloat(response.Summary.cost)-parseFloat(response.Expenses.Amount)).toFixed(2);
							tbodyHtml += '<tr><th scope="row" width="30%">Net Profit:</th><td>$'+netincome+'</td></tr>';
						}
						else
						{
							var netincome = (parseFloat(response.Summary.netAmount)-parseFloat(response.Summary.cost)).toFixed(2);
							tbodyHtml += '<tr><th scope="row" width="30%">Net Profit:</th><td>$'+netincome+'</td></tr>';
						}
						$('#tblReport tbody').empty();						
						$('#tblReport tbody').append(tbodyHtml);
					}
					else {
						$('#tblReport tbody').empty();
						$('#tblReport tbody').append('<tr><td colspan="2"><div class="alert alert-danger text-center">No Record Found</div></td></tr>');
					}
				}
				else {
					$('#tblReport tbody').empty();
					$('#tblReport tbody').append('<tr><td colspan="2"><div class="alert alert-danger text-center">'+response[0].ErrorMessage+'</div></td></tr>');
				}
				$('.reportpanel').show();
				var etc = $('#tblReport').elementToCSV();
				break;		
		}
	}
	
	/*$('.logout a').click(function() {
		document.cookie = "CrewCentreSession=;; path=/";
		self.location.href = "logout.php";
	});*/
	
	$('.navigation-brand').click(function() {
		navbartoggle_trigger();
		window.location = "/";
	});
	
	$('.menu li .report').click(function() {
		navbartoggle_trigger();
		if (is_report_enabled)
		{
			var divReport = document.createElement('div');
			divReport.innerHTML = buildReportDiv();
			$('.content-container').empty();
			$('.content-container').append(divReport);
			addReportEvent();
			if (is_oldreport_enabled)
			{
				$('#headingReportChart.panel-title a:eq(0)').attr('aria-expanded', true);
				$('#headingReportDetail.panel-title a:eq(1)').attr('aria-expanded', false);
				var statusObj = {};
				var curdate = new Date();
				curdate = moment().format('YYYY-MM-DD');
				jsoninfo["ToDate"] = curdate;
				getInitialReportsReq(jsoninfo, statusObj, processCallBack);
			}
			else
			{
				$('#headingReportChart .panel-title').find('a').attr('aria-expanded', false);
				$('#headingReportDetail .panel-title').find('a').attr('aria-expanded', true);
				$('#reportdetail').collapse('show');
				$('#reportchart').collapse('hide');
				$('#headingReportChart .panel-title > a').on('click',function(e){
					showRequiredSubscription("Ultimate, Enterprise or EnterprisePlus");
					return false;
				});
			}			
		}
		else
		{
			showRequiredSubscription('Premium, Ultimate or Enterprise');
			return false;
		}
	});
	
	$('.page-footer .privacy').click(function() {
		var divPrivacy = document.createElement('div');
		divPrivacy.innerHTML = buildPrivacyDiv();
		$('.content-container').empty();
		$('.content-container').append(divPrivacy);
		return false;
	});

	$('.page-footer .terms').click(function() {
		var divTerms = document.createElement('div');
		divTerms.innerHTML = buildTermsDiv();
		$('.content-container').empty();
		$('.content-container').append(divTerms);
		return false;
	});
	
	$('.menu li .cashlog').click(function() {
		navbartoggle_trigger();
		var divCash = document.createElement('div');
		divCash.innerHTML = buildCashDiv();
		$('.content-container').empty();
		$('.content-container').append(divCash);
		addCashEvent();
	});
	
	$('.menu li .revenue').click(function() {
		navbartoggle_trigger();
		var divRev = document.createElement('div');
		divRev.innerHTML = buildRevenueDiv();
		$('.content-container').empty();
		$('.content-container').append(divRev);
		addRevenueEvent();
	});
	
	$('.dropdown-menu.inventory').on('click', 'li', function() {
		navbartoggle_trigger();
		if (is_inventory_enabled)
		{
			var divInvent = document.createElement('div');
			var href = $(this).find('a').prop('href').split('#')[1];
			$('.content-container').empty();
			if (href === 'calculatestock')
			{
				if (is_oldinventory_enabled)
				{
					divInvent.innerHTML = buildCalcStockDiv();
					$('.content-container').append(divInvent);
				}
				else
				{
					showRequiredSubscription("Ultimate, Enterprise or EnterprisePlus");
					return false;
				}
				calcInventoryEvent();
			}
			else if (href === 'trackstock')			
			{
				divInvent.innerHTML = buildSearchStockDiv();
				$('.content-container').append(divInvent);
				searchInventoryEvent();
			}
			//processUPCScan();
			$(document).scannerDetection({
					timeBeforeScanTest: 200, // wait for the next character for upto 200ms
					avgTimeByChar: 40, // it's not a barcode if a character takes longer than 100ms
					preventDefault: true,
					ignoreIfFocusOn: 'input',
					endChar: [13],
						onComplete: function(barcode, qty){
							if (!$('#StockDialog').length || $('#StockDialog').is(':hidden')) {
								$('#SrchTerm').val(barcode);
								submitEvent('search', 'stock');
							} else {
								$('#productcode').val(barcode);
							}
				    } // main callback function	,
					,
					onError: function(string, qty) {
						$('#SrchTerm').val ($('#SrchTerm').val()  + string);
					}
			});
		}
		else
		{
			showRequiredSubscription('Premium, Ultimate or Enterprise');
			return false;
		}
	});
	
	$('.dropdown-menu.invoice').on('click', 'li', function() {
		navbartoggle_trigger();
		var statusObj = {};
		var divInv = document.createElement('div');
		var href = $(this).find('a').prop('href').split('#')[1];
		if (href === 'search_add_invoice')
		{
			divInv.innerHTML = buildInvoiceDiv();
			var listOfVendor = getAllVendorForInvoice(statusObj, processCallBack, 'manual');
			var listOfCategory = getAllCategoryForInvoice(statusObj, processCallBack, 'manual');
		}
		else if (href === 'import_invoice')
		{
			divInv.innerHTML = buildImportInvoiceDiv();
			//var listOfVendor = getAllVendorForInvoice(statusObj, processCallBack, 'manual');
			//var listOfCategory = getAllCategoryForInvoice(statusObj, processCallBack, 'manual');
			var listOfCategory = getCloverAllCategory(merchantinfo.mid, merchantinfo.oauth, statusObj, processCallBack, null);
			var listOfTag = getCloverAllTagsReq(merchantinfo.mid, merchantinfo.oauth, statusObj, processCallBack, null);
		}
		else if (href === 'load_invoice')
		{			
			divInv.innerHTML = buildLoadInvoiceDiv();
			//var listOfVendor = getAllVendorForInvoice(statusObj, processCallBack);
			//var listOfCategory = getAllCategoryForInvoice(statusObj, processCallBack, 'auto');
			var listOfCategory = getCloverAllCategory(merchantinfo.mid, merchantinfo.oauth, statusObj, processCallBack, null);
			var listOfTag = getCloverAllTagsReq(merchantinfo.mid, merchantinfo.oauth, statusObj, processCallBack, null);
		}
		$('.content-container').empty();
		$('.content-container').append(divInv);
		addInvoiceEvent();
		$("[data-toggle=popover]").popover();
	});

	$('.dropdown-menu.vendor').on('click', 'li', function() {
		navbartoggle_trigger();
		var statusObj = {};
		vendorid = $(this).find('a').prop('href').split('#vendor')[1];
		if (vendorid === 'Add')
		{
			var response = {"VendorName":"","SalesPerson":"","SalesCellPhone":"","SalesEmail":""};
			var divVendor = document.createElement('div');
			divVendor.innerHTML = buildVendorDiv(response);
			$('.content-container').empty();
			$('.content-container').append(divVendor);
			$('#UpdateVendor').html('Add Vendor');
			$('#DeleteVendor').hide();
			addVendorEvent();
		}
		else
		{
			var vendor = getVendorByIdReq(vendorid, statusObj, processCallBack);
		}
	});
	
	$('.dropdown-menu.category').on('click', 'li', function() {		
		navbartoggle_trigger();
		var statusObj = {};
		catid = $(this).find('a').prop('href').split('#category')[1];
		if (catid === 'Add')
		{
			var response = {"CatName":""};
			var divCategory = document.createElement('div');
			divCategory.innerHTML = buildCategoryDiv(response);			
			$('.content-container').empty();
			$('.content-container').append(divCategory);
			$('#UpdateCategory').html('Add Category');
			$('#DeleteCategory').hide();
			addCategoryEvent();
		}
		else
		{
			var category = getCategoryByIdReq(catid, statusObj, processCallBack);
		}
	});
	
	$('.dropdown-menu.expensetype').on('click', 'li', function() {
		navbartoggle_trigger();
		var statusObj = {};
		expensetypeid = $(this).find('a').prop('href').split('#expensetype')[1];
		if (expensetypeid === 'Add') {
			$('#ExpenseTypeDialog').remove();
			var modalExpenseType = buildExpenseTypeModal();
			$(document.body).append(modalExpenseType);
			$("#ExpenseTypeDialog").modal("show");
			//$('#UpdateCategory').html('Add Expense Type');
			//$('#DeleteCategory').hide();
			addExpenseTypeEvent();
		}
		else if (expensetypeid === 'All') {
			var divViewAllExpenses = document.createElement('div');			
			divViewAllExpenses.innerHTML = buildViewAllExpensesDiv();
			var listOfExpenseType = getAllExpenseTypeReq(jsoninfo, statusObj, processCallBack, true);
			$('.content-container').empty();
			$('.content-container').append(divViewAllExpenses);
			viewAllExpensesEvent();
		}
		else {
			var expense = getExpenseTypeByIdReq(expensetypeid, statusObj, processCallBack);
		}
	});
	
	function showLoader() {
		$('.container-fluid').hide();
		var div = document.createElement('div');
		div.align = "center";
		div.innerHTML = '<h4>Please Wait</h4><div class="progress" style="width:60%;">\
                      <div class="progress-bar progress-bar-success progress-bar-striped active" role="progressbar"\
					aria-valuenow="100" aria-valuemin="0" aria-valuemax="100" style="width:100%; height: 45px">\
                      </div>\
                    </div >';
		document.body.appendChild(div);
	}
	
	function buildSearchStockDiv()
	{
		return '<div class="panel panel-info">\
		<div class="panel-heading">Item Search | Add | Edit</div>\
		<div class="panel-body">\
			<form id="stock_track_form" name="stock_track_form" method="post" class="well form-horizontal">\
				<row>\
					<div class="form-group" style="margin-top:-20px;">\
						<div class="col-lg-12 col-md-12">\
							<div class="h3">\
								<button type="button" class="btn btn-success" id="addItem"><i class="fa fa-plus-circle"></i> Add Item</button>\
							</div>\
						</div>\
					</div>\
				</row>\
				<row>\
					<div class="form-group">\
						<div class="col-lg-5 col-md-5">\
							<div class="input-group date" id="datetimepicker12">\
								<input type="text" class="form-control inputdate" id="StockRecordDate" name="StockRecordDate" />\
								<span class="input-group-addon">\
									<span class="glyphicon glyphicon-calendar"></span>\
								</span>\
							</div>\
						</div>\
						<div class="col-md-2 col-lg-2 form-group" style="width:4px; margin-bottom: -10px;">&nbsp;</div>\
						<div class="col-lg-5 col-md-5" style="margin-top: -11px;">\
							<div class="input-group add-on has-feedback has-label-clear">\
							  <input class="form-control" placeholder="Search by label\'s name" name="SrchLabel" id="SrchLabel" type="text">\
							  <span class="label-control-clear glyphicon glyphicon-remove form-control-feedback hidden"></span>\
							  <span class="input-group-btn">\
								<button class="btn btn-info searchlabel" type="submit"><i class="glyphicon glyphicon-search"></i></button>\
							  </span>\
							</div>\
						</div>\
					</div>\
				</row>\
				<row>\
					<div class="col-md-6 col-lg-6 input-group add-on has-feedback has-clear">\
					  <input class="form-control" placeholder="Search by name or product code" name="SrchTerm" id="SrchTerm" type="text">\
					  <span class="form-control-clear glyphicon glyphicon-remove form-control-feedback hidden"></span>\
					  <span class="input-group-btn">\
						<button class="btn btn-info searchstock" type="submit"><i class="glyphicon glyphicon-search"></i></button>\
					  </span>\
					</div>\
				</row>\
			</form>\
		</div>\
		<div class="panel-body instantstockpanel">\
			<div class="col-md-12 col-lg-12" style="max-height:500px;overflow:auto;">\
			<table class="table table-responsive table-striped table-condensed" id="tblInstantStock">\
			<thead class="bg-success">\
			</thead>\
			<tbody>\
			</tbody>\
			</table>\
			</div>\
			<div class="col-md-12 col-lg-12 totalstockcountrow">\
			</div>\
		</div>\
		</div>';
	}
	
	function buildCalcStockDiv()
	{
		return '<div class="panel panel-info">\
			<div class="panel-heading">Inventory Usage Report</div>\
			<div class="panel-body">\
				<form id="stock_eval_form" name="stock_eval_form" method="post" class="well form-horizontal">\
						<row>\
							<div class="form-group">\
								<div class="col-lg-5 col-md-5">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="selectfrequency">Frequency:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<select class="form-control" id="selectfrequency" name="selectfrequency">\
											<option value="3d">3 days lookback</option>\
											<option value="4d">4 days lookback</option>\
											<option value="5d">5 days lookback</option>\
											<option value="6d">6 days lookback</option>\
											<option value="weekly" selected>Weekly</option>\
											<option value="monthly">Monthly</option>\
											<option value="quarterly">Quarterly</option>\
										</select>\
									</div>\
								</div>\
								<div class="col-md-2 col-lg-2 form-group" style="width:4px; margin-bottom: -10px;">&nbsp;</div>\
								<div class="col-lg-5 col-md-5" style="margin-bottom: -8px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="CurrentDate">Current Date:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<div class="input-group date" id="datetimepicker11">\
											<input type="text" class="form-control inputdate" id="CurrentDate" name="CurrentDate" />\
											<span class="input-group-addon">\
												<span class="glyphicon glyphicon-calendar"></span>\
											</span>\
										</div>\
									</div>\
								</div>\
							</div>\
						</row>\
						<row>\
							<div class="form-group">\
								<div class="col-lg-5 col-md-5" style="margin-bottom: -10px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="newstockcategory">Category:</label>\
									</div>\
									<div class="col-lg-9 col-md-9" style="margin-top: -10px;">\
										<select class="form-control selectpicker" multiple id="newstockcategory" name="stockcategory">\
										</select>\
									</div>\
								</div>\
								<div class="col-md-2 col-lg-2 form-group" style="width:4px; margin-bottom: -10px;">&nbsp;</div>\
								<div class="col-lg-5 col-md-5" style="margin-bottom: -10px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="selectvendor">Label:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<select class="form-control" id="selectvendor" name="selectvendor">\
											<option value="">All</option>\
										</select>\
									</div>\
								</div>\
							</div>\
						</row>\
						<row>\
							<div class="form-group">\
								<div class="col-lg-5 col-md-5">\
									<div class="col-lg-3 col-md-3">&nbsp;</div>\
									<div class="col-lg-9 col-md-9">\
										<div class="h3">\
											<button type="submit" class="btn btn-info" id="GetReport"><span class="glyphicon glyphicon-modal-window"></span> Calculate</button>\
										</div>\
									</div>\
								</div>\
							</div>\
						</row>\
				</form>\
			</div>\
			<div class="panel-body stockpanel">\
				<div class="col-md-12 col-lg-12" style="max-height:500px;overflow:auto;">\
				<table class="table table-responsive table-striped table-condensed" id="tblStock">\
				<thead class="bg-success">\
				</thead>\
				<tbody>\
				</tbody>\
				</table>\
				</div>\
				<div class="col-md-12 col-lg-12 totalcountrow">\
				</div>\
			</div>\
			</div>';
	}
	
	function buildUpdateStockDiv()
	{
		return '<div><h2>Under Construction - This Feature Coming Soon!</h2></div>';
	}
	
	function buildCashDiv()
	{
		return '<div class="panel panel-info">\
			<div class="panel-heading">Cash Log</div>\
			<div class="panel-body">\
				<form id="cash_searchform" name="cash_searchform" method="post" class="well form-horizontal">\
						<row>\
							<div class="form-group">\
								<div class="col-lg-5 col-md-5">\
									<div class="col-lg-3 col-md-3"><label class="control-label" for="CashFromDate">From:</label></div>\
									<div class="col-lg-9 col-md-9">\
										<div class="input-group date" id="datetimepicker9">\
											<input type="text" class="form-control inputdate" id="CashFromDate" name="CashFromDate" />\
											<span class="input-group-addon">\
												<span class="glyphicon glyphicon-calendar"></span>\
											</span>\
										</div>\
									</div>\
								</div>\
								<div class="col-md-2 col-lg-2 form-group" style="width:4px; margin-bottom: -10px;">&nbsp;</div>\
								<div class="col-lg-5 col-md-5" style="margin-bottom: -8px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="CashToDate">To:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<div class="input-group date" id="datetimepicker10">\
											<input type="text" class="form-control inputdate" id="CashToDate" name="CashToDate" />\
											<span class="input-group-addon">\
												<span class="glyphicon glyphicon-calendar"></span>\
											</span>\
										</div>\
									</div>\
								</div>\
							</div>\
						</row>\
						<row>\
							<div class="form-group">\
								<div class="col-lg-5 col-md-5">\
									<div class="col-lg-3 col-md-3">&nbsp;</div>\
									<div class="col-lg-9 col-md-9">\
										<div class="h3">\
											<button type="submit" class="btn btn-info" id="GetCashLog"><span class="glyphicon glyphicon-search"></span> Get Cash Log</button>\
											<button type="button" class="btn btn-success" id="AddCash"><i class="fa fa-plus-circle"></i> Add Cash</button>\
										</div>\
									</div>\
								</div>\
							</div>\
						</row>\
				</form>\
			</div>\
			<div class="panel-body cashpanel">\
				<div class="col-md-12 col-lg-12" style="overflow:auto;">\
				<table class="table table-responsive table-striped table-condensed" id="tblCash">\
				<thead class="bg-success">\
				</thead>\
				<tbody>\
				</tbody>\
				</table>\
				</div>\
			</div>\
			</div>';
	}
	
	function buildExpenseDiv()
	{
		return '<div class="panel panel-info">\
				<div class="panel-heading">Expense for <span class="expensetitle"></span><span class="expdescription"></span><input type="hidden" id="exptypeid" /></div>\
				<div class="panel-body">\
				<form id="expense_searchform" name="expense_searchform" method="post" class="well form-horizontal">\
						<row>\
							<div class="form-group">\
							</div>\
						</row>\
						<row>\
							<div class="form-group">\
								<div class="col-lg-5 col-md-5">\
									<div class="col-lg-3 col-md-3"><label class="control-label" for="FromDate">From:</label></div>\
									<div class="col-lg-9 col-md-9">\
										<div class="input-group date" id="datetimepicker7">\
											<input type="text" class="form-control inputdate" id="ExpFromDate" name="ExpFromDate" />\
											<span class="input-group-addon">\
												<span class="glyphicon glyphicon-calendar"></span>\
											</span>\
										</div>\
									</div>\
								</div>\
								<div class="col-md-2 col-lg-2 form-group" style="width:4px; margin-bottom: -10px;">&nbsp;</div>\
								<div class="col-lg-5 col-md-5" style="margin-bottom: -8px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="ToDate">To:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<div class="input-group date" id="datetimepicker8">\
											<input type="text" class="form-control inputdate" id="ExpToDate" name="ExpToDate" />\
											<span class="input-group-addon">\
												<span class="glyphicon glyphicon-calendar"></span>\
											</span>\
										</div>\
									</div>\
								</div>\
							</div>\
						</row>\
						<row>\
							<div class="form-group">\
								<div class="col-lg-5 col-md-5">\
									<div class="col-lg-3 col-md-3">&nbsp;</div>\
									<div class="col-lg-9 col-md-9">\
										<div class="h3">\
											<button type="submit" class="btn btn-info" id="GetExpense"><span class="glyphicon glyphicon-search"></span> Get Expense</button>\
											<button type="button" class="btn btn-success" id="AddExpense"><i class="fa fa-plus-circle"></i> Add Expense</button>\
										</div>\
									</div>\
								</div>\
							</div>\
						</row>\
					</form>\
				</div>\
				<div class="panel-body expensepanel">\
					<div class="col-md-12 col-lg-12" style="overflow:auto;">\
					<table class="table table-responsive table-striped table-condensed" id="tblExpense">\
					<thead class="bg-success">\
					</thead>\
					<tbody>\
					</tbody>\
					</table>\
					</div>\
				</div>\
			</div>';
	}
	
	function buildReportDiv()
	{
		var report_html = '<div class="panel panel-info">\
				<div class="panel-heading">Report</div>\
				<div class="panel-body">\
				<div class="panel-group" id="accordion" role="tablist" aria-multiselectable="true">';
			report_html += '<div class="panel panel-warning">\
				<div class="panel-heading" role="tab" id="headingReportChart">\
				  <h4 class="panel-title">\
					<a class="expanded" role="button" data-toggle="collapse" data-parent="#accordion" href="#reportchart" aria-expanded="true" aria-controls="reportchart">\
					  Summary Report Chart\
					</a>\
				  </h4>\
				</div>\
				<div id="reportchart" class="panel-collapse collapse in" role="tabpanel" aria-labelledby="headingReportChart">\
					<div class="chartWrapper">\
						  <div class="chartAreaWrapper">\
							<canvas id="revenueChart"></canvas>\
						  </div>\
						  <div class="dailyReportChartWrapper">\
							<canvas id="dailyReportChart"></canvas>\
						  </div>\
					</div>\
				</div>\
			  </div>';
			report_html += '<div class="panel panel-warning">\
						<div class="panel-heading" role="tab" id="headingReportDetail">\
						  <h4 class="panel-title">\
							<a class="collapsed" role="button" data-toggle="collapse" data-parent="#accordion" href="#reportdetail" aria-expanded="false" aria-controls="reportdetail">\
							  Report Details\
							</a>\
						  </h4>\
						</div>\
						<div id="reportdetail" class="panel-collapse collapse" role="tabpanel" aria-labelledby="headingReportDetail">\
						  <div class="panel-body">\
							<form id="report_searchform" name="report_searchform" method="post" class="well form-horizontal">\
								<row>\
									<div class="form-group">\
										<div class="col-lg-5 col-md-5">\
											<div class="col-lg-3 col-md-3"><label class="control-label" for="FromDate">From:</label></div>\
											<div class="col-lg-9 col-md-9">\
												<div class="input-group date" id="datetimepicker5">\
													<input type="text" class="form-control inputdate" id="ReptFromDate" name="ReptFromDate" />\
													<span class="input-group-addon">\
														<span class="glyphicon glyphicon-calendar"></span>\
													</span>\
												</div>\
											</div>\
										</div>\
										<div class="col-md-2 col-lg-2 form-group" style="width:4px; margin-bottom: -10px;">&nbsp;</div>\
										<div class="col-lg-5 col-md-5" style="margin-bottom: -8px;">\
											<div class="col-lg-3 col-md-3">\
												<label class="control-label" for="ToDate">To:</label>\
											</div>\
											<div class="col-lg-9 col-md-9">\
												<div class="input-group date" id="datetimepicker6">\
													<input type="text" class="form-control inputdate" id="ReptToDate" name="ReptToDate" />\
													<span class="input-group-addon">\
														<span class="glyphicon glyphicon-calendar"></span>\
													</span>\
												</div>\
											</div>\
										</div>\
									</div>\
								</row>\
								<row>\
									<div class="form-group">\
										<div class="col-sm-12 col-xs-12 col-lg-12 col-md-12">\
											<div class="col-lg-3 col-md-3">&nbsp;</div>\
											<div class="col-lg-9 col-md-9">\
												<div class="h3" style="display:inline">\
													<button type="button" class="btn btn-success" id="GenerateReport"><span class="glyphicon glyphicon-cog"></span> Generate Report</button>\
		<span id="oldreporttooltip" class="tool-tip" data-toggle="tooltip" data-placement="top" data-title="View Old Report with Ultimate or Enterprise subscription"><button type="submit" class="btn btn-info" id="GetOldReport"><span class="fa fa-line-chart"></span> Get Old Report</button></span>\
												<button type="button" class="btn btn-warning" id="GetLiveReport"><span class="fa fa-line-chart"></span> Get On-The-Fly Report</button>\
												</div>\
											</div>\
										</div>\
									</div>\
								</row>\
								<row>\
									<div class="form-group">\
										<div class="col-lg-5 col-md-5">\
											<div class="col-lg-3 col-md-3">\
												<label class="control-label" for="reportTimeFrame">Timeframe:</label>\
											</div>\
											<div class="col-lg-9 col-md-9">\
												<select class="form-control" id="reportTimeFrame" name="reportTimeFrame">\
													<option value=""></option>\
													<option value="yesterday">Yesterday</option>\
													<option value="previousmonth">Previous Month</option>\
													<option value="previousmonthlastyear">Previous Month Last Year</option>\
													<option value="sameperiodlastyear">Same Period of Last Year</option>\
													<option value="lastonemonth">Last 1 Month</option>\
													<option value="lastthreemonths">Last 3 Months</option>\
													<option value="previousyear">Previous Year</option>\
													<option value="mtd">MTD</option>\
													<option value="ytd">YTD</option>\
												</select>\
											</div>\
										</div>\
									</div>\
								</row>\
							</form>\
						  </div>\
						  <div class="panel-body reportpanel">\
							<div class="col-md-12 col-lg-12" style="overflow:auto;">\
								<table class="table table-responsive table-striped table-condensed" id="tblReport">\
								<thead class="bg-success">\
								</thead>\
								<tbody>\
								</tbody>\
								</table>\
							</div>\
						  </div>\
						</div>\
					</div>\
				  </div>\
			</div>';
		return report_html;
	}
	
	function buildPrivacyDiv()
	{
		return '<div class="panel panel-info">\
		<div class="panel-title panel-heading text-center" style="font-weight: bold;">Privacy Policy</div>\
		<div class="panel-body">\
			<p style="color: #37538A;">\
				<b><span style="font-family: Arial; font-size: 10.5pt;">Effective Date</span></b>\
			</p>\
			<p class="h5">\
				March 15th, 2019.\
			</p>\
			<p style="color: #37538A;">\
				<b><span style="font-family: Arial; font-size: 10.5pt;">Disclaimer</span></b>\
			</p>\
			<p class="h5">\
		In order to ensure your	privacy, information Game838 collects through our website at\
		www.game838.com (&quot;Site&quot;) is used only in the manner and for the purposes\
		described in this Game838 Privacy Policy (&quot;Privacy Policy.&quot;)\
		All statements, information, and data given herein are believed to be accurate and\
		reliable, but are presented without guarantee, expressed or implied. Statements or\
		suggestions concerning possible use of our products, including but not limited to the\
		design of Game838 products and systems, are made without representation or\
		warranty that any such use is free of patent infringement, and are not recommendations\
		to infringe any patent. The user should not assume that all safety measures are\
		indicated, or that other measures may not be required.\
		Game838 is committed to protecting online user privacy.\
			</p>\
			<p style="color: #37538A;">\
				<b><span style="font-family: Arial; font-size: 10.5pt;">User Consent to Privacy Policy</span></b>\
			</p>\
			<p class="h5">\
		Any person accessing, browsing, or otherwise using the Site, either manually or via an\
		automated device or program, shall be considered a &quot;User&quot;. All Users are bound by the\
		terms of this Privacy Policy. Users consent to the collection, use, and disclosure of\
		personally identifiable user information (&quot;Information&quot;) pursuant to the terms of this\
		Privacy Policy.\
			</p>\
		<p style="color: #37538A;">\
			<b><span style="font-family: Arial; font-size: 10.5pt;">Information Collected from Users</span></b>\
		</p>\
		<p class="h5">\
		Game838 collects the billing and shipping addresses, including relevant e-mail and\
		phone information. This includes users who register to become Game838 members\
		or enter any Game838 contests or other promotional features available on the Site.\
		Through the use of &quot;cookies&quot; (for more information regarding cookies, see below),\
		Game838 may collect and store anonymous information relating to Users\' browsing\
		patterns, including, for instance, the User\'s browser version, site referral information, IP\
		address, operating system, and other technical Site use information.\
		</p>\
		<p style="color: #37538A;">\
			<b><span style="font-family: Arial; font-size: 10.5pt;">Cookies</span></b>\
		</p>\
		<p class="h5">\
		The Site uses a feature of Internet web browsers called a cookie, which is a file that a\
		User\'s web browser places on a User\'s computer\'s hard drive, to assign an identification\
		code to the computer and to collect anonymous browsing information. On this Site,\
		cookies are used in conjunction with session variables to track a User\'s shopping cart\
		and expire as soon as an order is completed or if a shopping cart sits idle for a long\
		period without being checked out.<br/><br/>\
		Game838 does not use cookies to retrieve Information about Users from a User\'s\
		computer unless the User knowingly and willingly provided such Information. For\
		instance, Game838\'s cookies do not collect any Information and the cookies do\
		not collect, store or contain any credit card information.<br/><br/>\
		You may set your Internet web browser to notify you when you receive a cookie or to\
		prevent cookies from being sent. If you prevent a cookie from being sent, you may limit\
		the functionality Game838 can provide you when you visit the Site, especially when\
		purchasing an item on the Site.\
		</p>\
		<p style="color: #37538A;">\
			<b><span style="font-family: Arial; font-size: 10.5pt;">Limited Collection & Use of Information</span></b>\
		</p>\
		<p class="h5">\
		Game838 does not collect data indiscriminately. Game838 collects personal\
		information only for the purposes of providing and promoting the services we offer, and\
		limits use to those purposes, including initiating, maintaining, enhancing, and\
		terminating the employee-employer relationship. Personal information shall be collected\
		by fair and lawful means, and not by misleading or deceiving individuals about the\
		purpose for which information is collected.\
		Game838 uses the Information collected from its Users to:\
		<ul>\
		<li>Respond to Users\' questions or comments;\
		<li>Administer a User\'s contest entry or entry in another promotional feature;\
		<li>Fulfill a User\'s purchase request and notify Users of their order status; and\
		<li>Provide Users with important functionality changes to the Site, new Game838\
		services, and special offers we think you will find valuable.\
		</ul>\
		</p>\
		<p style="color: #37538A;">\
		<b><span style="font-family: Arial; font-size: 10.5pt;">Aggregate & Anonymous Data</span></b>\
		</p>\
		<p class="h5">\
		Without limiting the confidentiality, data protection, and intellectual property rights\
		terms set forth in this Privacy Policy, Game838 has a perpetual right to use\
		aggregated, anonymized, and statistical data (&quot;Aggregated Data&quot;) derived from the\
		operation of the Application or services (&quot;Services&quot;) provided to users, and nothing\
		herein shall be construed as prohibiting Game838 from utilizing the Aggregated\
		Data in the provision of its Services or for operating purposes.\
		</p>\
		<p style="color: #37538A;">\
		<b><span style="font-family: Arial; font-size: 10.5pt;">Retention & Disposal</span></b>\
		</p>\
		<p class="h5">\
		Game838 retains personal information only as long as necessary to fulfill the stated\
		purposes or as legally required and thereafter appropriately disposes of such\
		information. Game838 will specify minimum and maximum retention periods for\
		the various records containing personal information.\
		When personal information is no longer necessary or relevant for the identified purpose\
		or to fulfill a legal or business requirement, it shall be securely destroyed. Game838\
		will either physically or electronically erase the personal information or make it\
		anonymous in a non-recoverable manner.\
		</p>\
		<p style="color: #37538A;">\
		<b><span style="font-family: Arial; font-size: 10.5pt;">Customer Success & Support</span></b>\
		</p>\
		<p class="h5">\
		When requesting support from Game838 you are permitting access to the\
		customer Web Application interface and the data contained within. To effectively\
		support the customer\'s Web Application, Customer Success Representatives of\
		Game838 will have support administrator access to the customer\'s Application and\
		will be able to view, edit, modify or otherwise alter the customer\'s Web Application\
		through the web portal.<br/><br/>\
		Customer Success Representatives will adhere to the following guidelines:\
		<ul>\
		<li>Are permitted to only work in the customer Web Application as the need to\
		support the customer request\
		<li>Will have access to information displayed in the web application (Excluding\
		confidential information, such as bank account numbers, routing numbers, etc.)\
		<li>Will escalate issues to Database Administrators or the Development Team as\
		necessary to report bugs in the Application\
		</ul>\
		</p>\
		<p style="color: #37538A;">\
		<b><span style="font-family: Arial; font-size: 10.5pt;">Data Access</span></b>\
		</p>\
		<p class="h5">\
		Database Administrators of Game838 will have access to customers data as\
		required to perform routine maintenance, security upgrades, schema changes, etc. As\
		per Game838 Security Policies, Database Administrators will not add, remove,\
		delete, or otherwise modify customer raw data as input in by the customer, unless\
		otherwise explicitly requested.\
		</p>\
		<p style="color: #37538A;">\
		<b><span style="font-family: Arial; font-size: 10.5pt;">Disclosure of Information to Third Parties</span></b>\
		</p>\
		<p class="h5">\
		Unless we have your consent or except as required or permitted by law, Game838\
		will not sell, share, trade, or give away any Information that it collects or receives\
		regarding its Users.<br/><br/>\
		Game838 may disclose information about our Users to others if we have a good\
		faith belief that we are required to do so by law or legal process, to respond to claims,\
		or to protect the rights, property, or safety of Game838 or others. Game838\
		may disclose Information to a third party in the event that a third party acquires\
		Game838 or its assets. (See Sale or Acquisition section below.)<br/><br/>\
		Game838 may share information about you with third parties in certain\
		circumstances including in the following situations:<br/><br/>\
		<ul>\
		<li><b>Blogs, Online Postings, and Testimonials</b> &#8208; Game838 may decide to allow\
		users to share comments, postings, testimonials, or other information. If you\
		choose to submit such information to us, the information that you submit may\
		be available generally to the public. The information you provide in these areas\
		may be read, collected, and used by others who access them.\
		<li><b>Business Transition</b> &#8208; In the event that Game838, or any portion of our\
		assets, are acquired, we may share all types of information with the acquiring\
		company.\
		<li><b>Online Applications & Tools</b> &#8208; Game838 may offer tools, widgets, or\
		applications on our website, such as search engine functionalities, that are\
		powered by third parties. If you use those applications or tools, any information\
		that you provide may be shared with the third party that provides that\
		functionality. The third party\'s use of that information is subject to their privacy\
		notice.\
		<li><b>Affiliates</b> &#8208; Game838 may share information with companies that we own or\
		control, that are owned or controlled by us, or that are under common\
		ownership or control.\
		<li><b>Law Enforcement</b> &#8208; Game838 may report to law enforcement agencies any\
		activities that we reasonably believe to be unlawful, or that we reasonably believe\
		may aid a law enforcement investigation into unlawful activity. In addition, we\
		reserve the right to release your information to law enforcement agencies if we\
		determine, in our sole judgment, that either you have violated our policies, or\
		the release of your information may protect the rights, property, or safety of\
		Game838, or another person.\
		<li><b>Partners</b> &#8208; Game838 may share information with other companies that\
		provide products or services that we think may be of interest to you.\
		<li><b>Service Providers</b> &#8208; Game838 may share information with companies or\
		individuals that provide us with services. These services may include, among\
		other things, providing products or services to you on our behalf, creating or\
		maintaining our databases, researching and analyzing the people who request\
		information from us, preparing and distributing communications, or responding\
		to inquiries.\
		<li><b>Legal Process</b> &#8208; Game838 may be required to disclose personal data in\
		response to lawful requests by public authorities, including to meet national\
		security or law enforcement requirements. This also includes sharing your\
		information with governmental entities, or third parties in response to subpoenas,\
		court orders, another legal process, or as we believe is necessary to exercise our\
		legal rights, to defend against legal claims that have been brought against us, or\
		to defend against possible legal claims that we determine in our sole discretion\
		might be brought against us.\
		<li><b>Linked Websites</b> &#8208; Our website, our emails, or our application may link to third\
		parties\' websites. The Site may provide hyperlinks, which are highlighted words\
		or pictures within a hypertext document that, when clicked, take you to another\
		place within the document, to another document altogether, or may take you to\
		a third-party website not controlled by Game838 These hyperlinked thirdparty\
		websites may collect and disclose Information different than this Site.\
		Game838 is not responsible for the collection, use, or disclosure of\
		information collected through these websites, and Game838 expressly\
		disclaims any and all liability related to such collection, use, or disclosure. It is\
		also possible that third parties\' websites or e-mails may link to our website.\
		Game838 is not responsible for the content or the privacy practices\
		employed by third parties, and information collected by third parties is not\
		governed by Game838\'s privacy notice.\
		</ul>\
		If Game838 has knowledge that a third party uses or discloses personal information\
		in an unapproved manner, Game838 takes reasonable steps to prevent or stop the\
		use or disclosure.<br/>\
		Where applicable, to limit or opt out of the disclosure of personal information,\
		individuals should contact their employer or Game838 in the manner set out in the\
		Enforcement section.\
		</p>\
		<p style="color: #37538A;">\
		<b><span style="font-family: Arial; font-size: 10.5pt;">Security</span></b>\
		</p>\
		<p class="h5">\
		Game838 has a variety of security measures and controls in place to protect the\
		confidentiality, integrity, and availability of information that we collect and to secure\
		your personal information from accidental loss unauthorized access, use, alteration, and\
		disclosure.\
		</p>\
		<p style="color: #37538A;">\
		<b><span style="font-family: Arial; font-size: 10.5pt;">Access</span></b>\
		</p>\
		<p class="h5">\
		Unless Game838 is permitted or required by law to prohibit access, Game838\
		makes personal information available for review and updating, either directly through\
		the self-service feature in its products, by directing individuals to the employer for\
		access, or through an access request made to established contacts within Game838.<br/>\
		Game838 responds to requests within the time limit set out by the applicable\
		privacy legislation and, if applicable, provides the individual with an estimate of the cost\
		associated with administering and responding to the request. Game838 requires\
		sufficient information to authenticate requests for access.\
		</p>\
		<p style="color: #37538A;">\
		<b><span style="font-family: Arial; font-size: 10.5pt;">Sale or Acquisition</span></b>\
		</p>\
		<p class="h5">\
		In the event that another company acquires Game838 or all or part of its assets, we\
		reserve the right to include Information among the assets transferred to the acquiring\
		company.\
		</p>\
		<p style="color: #37538A;">\
		<b><span style="font-family: Arial; font-size: 10.5pt;">Applicable Law/International Issues</span></b>\
		</p>\
		<p class="h5">\
		Information that is submitted to this Site will be collected, processed, stored, disclosed,\
		and disposed of in accordance with applicable U.S. law. If you are a non-U.S. User, you\
		acknowledge and agree that we may collect and use your Information, as discussed\
		above, outside your resident jurisdiction. In addition, such Information may be stored on\
		servers located outside your resident jurisdiction. U.S. law may not provide the degree\
		of protection for Information that is available in other countries. By providing us with\
		your Information, you acknowledge that you have read this Privacy Policy, understand it,\
		agree to its terms and consent to the transfer of such Information outside your resident\
		jurisdiction. If you do not consent to the terms of this Policy, please do not use this Site,\
		but if you have already provided us with Information, please contact us and let us know\
		how you would like us to handle such information.\
		</p>\
		<p style="color: #37538A;">\
		<b><span style="font-family: Arial; font-size: 10.5pt;">Onward Transfer</span></b>\
		</p>\
		<p class="h5">\
		Game838 reserves the right to employ other companies and individuals as our\
		subcontractors or vendors to perform functions on our behalf. All such contractors are\
		contractually obligated to use and maintain the confidentiality of personal information in\
		accordance with this Privacy Policy.<br/><br/>\
		Game838 shall be liable in accordance with all applicable laws if found to have\
		willfully violated consumer\'s rights in the onward transfer of personal data to third\
		parties.\
		</p>\
		<p style="color: #37538A;">\
		<b><span style="font-family: Arial; font-size: 10.5pt;">Amendments to Privacy Policy</span></b>\
		</p>\
		<p class="h5">\
		Your continued use of the\
		website after modifications are posted constitutes an acknowledgment and acceptance\
		of the Privacy Policy and its modifications.<br/>\
		Game838 reserves the right, at any time, to modify, alter, or update the terms and\
		conditions of this Privacy Policy without prior notice. Modifications shall become\
		effective immediately upon being posted on our website.\
		</p>\
		</div>\
		</div>';
	}
	
	function buildTermsDiv()
	{
		return '<div class="panel panel-info">\
		<div class="panel-title panel-heading text-center" style="font-weight: bold;">End User License Agreement</div>\
		<div class="panel-body">\
			<p class="h5">\
		This Agreement was last modified on March 15, 2019.<br/><br/>\
		This copy of Applications ("the Software Product") and accompanying documentation is licensed and not sold. This Software Product is protected by copyright laws and treaties, as well as laws and treaties related to other forms of intellectual property. Game838 or its subsidiaries, affiliates, and suppliers (collectively "Game838") own intellectual property rights in the Software Product. The Licensee\'s ("you" or "your") license to download, use, copy, or change the Software Product is subject to these rights and to all the terms and conditions of this End User License Agreement ("Agreement").<br/><br/>\
			</p>\
			<p style="color: #37538A;">\
				<b><span style="font-family: Arial; font-size: 10.5pt;">Acceptance</span></b>\
			</p>\
			<p class="h5">\
		YOU ACCEPT AND AGREE TO BE BOUND BY THE TERMS OF THIS AGREEMENT BY SELECTING THE "ACCEPT" OPTION AND DOWNLOADING THE SOFTWARE PRODUCT OR BY INSTALLING, USING, OR COPYING THE SOFTWARE PRODUCT. YOU MUST AGREE TO ALL OF THE TERMS OF THIS AGREEMENT BEFORE YOU WILL BE ALLOWED TO DOWNLOAD THE SOFTWARE PRODUCT. IF YOU DO NOT AGREE TO ALL OF THE TERMS OF THIS AGREEMENT, YOU MUST SELECT "DECLINE" AND YOU MUST NOT INSTALL, USE, OR COPY THE SOFTWARE PRODUCT.\
			</p>\
			<p style="color: #37538A;">\
				<b><span style="font-family: Arial; font-size: 10.5pt;">License Grant</span></b>\
			</p>\
			<p class="h5">\
		This Agreement entitles you to install and use one copy of the Software Product. In addition, you may make one archival copy of the Software Product. The archival copy must be on a storage medium other than a hard drive, and may only be used for the re-installation of the Software Product. This Agreement does not permit the installation or use of multiple copies of the Software Product, or the installation of the Software Product on more than one merchant account at any given time, on a system that allows shared used of applications, on a multi-user network, or on any configuration or system of computers that allows multiple users. Multiple copy use or installation is only allowed if you obtain an appropriate licensing agreement for each user and each copy of the Software Product.\
			</p>\
			<p style="color: #37538A;">\
				<b><span style="font-family: Arial; font-size: 10.5pt;">Restrictions on Transfer</span></b>\
			</p>\
			<p class="h5">\
		Without first obtaining the express written consent of Game838, you may not assign your rights and obligations under this Agreement, or redistribute, encumber, sell, rent, lease, sublicense, or otherwise transfer your rights to the Software Product.\
			</p>\
		<p style="color: #37538A;">\
		<b><span style="font-family: Arial; font-size: 10.5pt;">Restrictions on Use</span></b>\
	</p>\
	<p class="h5">\
		You may not use, copy, or install the Software Product on any system with more than one merchant account, or permit the use, copying, or installation of the Software Product by more than one user or on more than one merchant account. If you hold multiple, validly licensed copies, you may not use, copy, or install the Software Product on any system with more than the number of merchant accounts permitted by license, or permit the use, copying, or installation by more users, or on more merchant accounts than the number permitted by license.<br/><br/>\
		You may not decompile, "reverse-engineer", disassemble, or otherwise attempt to derive the source code for the Software Product.<br/><br/>\
		You may not use the database portion of the Software Product in connection with any software other than the Software Product.\
	</p>\
		<p style="color: #37538A;">\
		<b><span style="font-family: Arial; font-size: 10.5pt;">Restrictions on Alteration</span></b>\
	</p>\
	<p class="h5">\
		You may not modify the Software Product or create any derivative work of the Software Product or its accompanying documentation. Derivative works include but are not limited to translations. You may not alter any files or libraries in any portion of the Software Product. You may not reproduce the database portion or create any tables or reports relating to the database portion.\
	</p>\
		<p style="color: #37538A;">\
		<b><span style="font-family: Arial; font-size: 10.5pt;">Restrictions on Copying</span></b>\
	</p>\
	<p class="h5">\
		You may not copy any part of the Software Product except to the extent that licensed use inherently demands the creation of a temporary copy stored in computer memory and not permanently affixed on storage medium. You may make one archival copy which must be stored on a medium other than a computer hard drive.\
	</p>\
		<p style="color: #37538A;">\
		<b><span style="font-family: Arial; font-size: 10.5pt;">Disclaimer of Warranties and Limitation of Liability</span></b>\
	</p>\
	<p class="h5">\
		UNLESS OTHERWISE EXPLICITLY AGREED TO IN WRITING BY GAME838, GAME838 MAKES NO OTHER WARRANTIES, EXPRESS OR IMPLIED, IN FACT OR IN LAW, INCLUDING, BUT NOT LIMITED TO, ANY IMPLIED WARRANTIES OF MERCHANTABILITY OR FITNESS FOR A PARTICULAR PURPOSE OTHER THAN AS SET FORTH IN THIS AGREEMENT OR IN THE LIMITED WARRANTY DOCUMENTS PROVIDED WITH THE SOFTWARE PRODUCT.<br/><br/>\
		Game838 makes no warranty that the Software Product will meet your requirements or operate under your specific conditions of use. Game838 makes no warranty that operation of the Software Product will be secure, error free, or free from interruption. YOU MUST DETERMINE WHETHER THE SOFTWARE PRODUCT SUFFICIENTLY MEETS YOUR REQUIREMENTS FOR SECURITY AND UNINTERRUPTABILITY. YOU BEAR SOLE RESPONSIBILITY AND ALL LIABILITY FOR ANY LOSS INCURRED DUE TO FAILURE OF THE SOFTWARE PRODUCT TO MEET YOUR REQUIREMENTS. GAME838 WILL NOT, UNDER ANY CIRCUMSTANCES, BE RESPONSIBLE OR LIABLE FOR THE LOSS OF DATA ON ANY COMPUTER OR INFORMATION STORAGE DEVICE.<br/><br/>\
		UNDER NO CIRCUMSTANCES SHALL GAME838, ITS DIRECTORS, OFFICERS, EMPLOYEES OR AGENTS BE LIABLE TO YOU OR ANY OTHER PARTY FOR INDIRECT, CONSEQUENTIAL, SPECIAL, INCIDENTAL, PUNITIVE, OR EXEMPLARY DAMAGES OF ANY KIND (INCLUDING LOST REVENUES OR PROFITS OR LOSS OF BUSINESS) RESULTING FROM THIS AGREEMENT, OR FROM THE FURNISHING, PERFORMANCE, INSTALLATION, OR USE OF THE SOFTWARE PRODUCT, WHETHER DUE TO A BREACH OF CONTRACT, BREACH OF WARRANTY, OR THE NEGLIGENCE OF GAME838 OR ANY OTHER PARTY, EVEN IF GAME838 IS ADVISED BEFOREHAND OF THE POSSIBILITY OF SUCH DAMAGES. TO THE EXTENT THAT THE APPLICABLE JURISDICTION LIMITS GAME838\'S ABILITY TO DISCLAIM ANY IMPLIED WARRANTIES, THIS DISCLAIMER SHALL BE EFFECTIVE TO THE MAXIMUM EXTENT PERMITTED.\
	</p>\
		<p style="color: #37538A;">\
		<b><span style="font-family: Arial; font-size: 10.5pt;">Limitation of Remedies and Damages</span></b>\
	</p>\
	<p class="h5">\
		Your remedy for a breach of this Agreement or of any warranty included in this Agreement is the correction or replacement of the Software Product. Selection of whether to correct or replace shall be solely at the discretion of Game838. Game838 reserves the right to substitute a functionally equivalent copy of the Software Product as a replacement. If Game838 is unable to provide a replacement or substitute Software Product or corrections to the Software Product, your sole alternate remedy shall be a refund of the purchase price for the Software Product exclusive of any costs for shipping and handling.<br/><br/>\
		Any claim must be made within the applicable warranty period. All warranties cover only defects arising under normal use and do not include malfunctions or failure resulting from misuse, abuse, neglect, alteration, problems with electrical power, acts of nature, unusual temperatures or humidity, improper installation, or damage determined by Game838 to have been caused by you. All limited warranties on the Software Product are granted only to you and are non-transferable. You agree to indemnify and hold Game838 harmless from all claims, judgments, liabilities, expenses, or costs arising from your breach of this Agreement and/or acts or omissions.\
	</p>\
		<p style="color: #37538A;">\
		<b><span style="font-family: Arial; font-size: 10.5pt;">Governing Law, Jurisdiction and Costs</span></b>\
	</p>\
	<p class="h5">\
		This Agreement is governed by the laws of Georgia, without regard to Georgia\'s conflict or choice of law provisions.\
	</p>\
		<p style="color: #37538A;">\
		<b><span style="font-family: Arial; font-size: 10.5pt;">Severability</span></b>\
	</p>\
	<p class="h5">\
		If any provision of this Agreement shall be held to be invalid or unenforceable, the remainder of this Agreement shall remain in full force and effect. To the extent any express or implied restrictions are not permitted by applicable laws, these express or implied restrictions shall remain in force and effect to the maximum extent permitted by such applicable laws.\
	</p>\
		<p style="color: #37538A;">\
		<b><span style="font-family: Arial; font-size: 10.5pt;">Contact Us</span></b>\
	</p>\
	<p class="h5">\
		If you have any questions about this Agreement, please contact us at info@game838.com.\
	</p>\
		</div>\
		</div>';
	}
	
	function buildRevenueDiv()
	{
		return '<div class="panel panel-info">\
			<div class="panel-heading">Revenue Summary</div>\
			<div class="panel-body">\
				<form id="rev_searchform" name="rev_searchform" method="post" class="well form-horizontal">\
						<row>\
							<div class="form-group">\
								<div class="col-lg-5 col-md-5">\
									<div class="col-lg-3 col-md-3"><label class="control-label" for="RevFromDate">From:</label></div>\
									<div class="col-lg-9 col-md-9">\
										<div class="input-group date" id="datetimepicker3">\
											<input type="text" class="form-control inputdate" id="RevFromDate" name="RevFromDate" />\
											<span class="input-group-addon">\
												<span class="glyphicon glyphicon-calendar"></span>\
											</span>\
										</div>\
									</div>\
								</div>\
								<div class="col-md-2 col-lg-2 form-group" style="width:4px; margin-bottom: -10px;">&nbsp;</div>\
								<div class="col-lg-5 col-md-5" style="margin-bottom: -8px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="RevToDate">To:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<div class="input-group date" id="datetimepicker4">\
											<input type="text" class="form-control inputdate" id="RevToDate" name="RevToDate" />\
											<span class="input-group-addon">\
												<span class="glyphicon glyphicon-calendar"></span>\
											</span>\
										</div>\
									</div>\
								</div>\
							</div>\
						</row>\
						<row>\
							<div class="form-group">\
								<div class="col-lg-5 col-md-5" style="margin-bottom: -10px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="PaymentType">Pay Type:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<select class="form-control" id="selectpaytype" name="selectpaytype">\
											<option value="">All</option>\
											<option value="Cash">Cash</option>\
											<option value="Check">Check</option>\
											<option value="Credit Card">Credit Card</option>\
											<option value="Debit Card">Debit Card</option>\
											<option value="External Pin Debit">External Pin Debit</option>\
											<option value="External Gift Card">External Gift Card</option>\
											<option value="Gift Card">Gift Card</option>\
										</select>\
									</div>\
								</div>\
							</div>\
						</row>\
						<row>\
							<div class="form-group">\
								<div class="col-lg-5 col-md-5">\
									<div class="col-lg-3 col-md-3">&nbsp;</div>\
									<div class="col-lg-9 col-md-9">\
										<div class="h3">\
											<button type="submit" class="btn btn-info" id="GetSummary"><span class="glyphicon glyphicon-search"></span> Get Summary</button>\
										</div>\
									</div>\
								</div>\
							</div>\
						</row>\
				</form>\
			</div>\
			<div class="panel-body revenuepanel">\
				<div class="col-md-12 col-lg-12" style="overflow:auto;">\
				<table class="table table-responsive table-striped table-condensed" id="tblRevenue">\
				<thead class="bg-success">\
				</thead>\
				<tbody>\
				</tbody>\
				</table>\
				</div>\
			</div>\
			</div>';
	}
	
	function buildInvoiceDiv()
	{
		return '<div class="panel panel-info">\
			<div class="panel-heading">Invoice Information</div>\
			<div class="panel-body">\
				<form id="inv_searchform" name="inv_searchform" method="post" class="well form-horizontal" autocomplete="off">\
						<row>\
							<div class="form-group">\
								<div class="col-lg-5 col-md-5">\
									<div class="col-lg-3 col-md-3"><label class="control-label" for="FromDate">From:</label></div>\
									<div class="col-lg-9 col-md-9">\
										<div class="input-group date" id="datetimepicker1">\
											<input type="text" class="form-control inputdate" id="FromDate" name="FromDate" />\
											<span class="input-group-addon">\
												<span class="glyphicon glyphicon-calendar"></span>\
											</span>\
										</div>\
									</div>\
								</div>\
								<div class="col-md-1 col-lg-1 form-group" style="width:4px; margin-bottom: -10px;">&nbsp;</div>\
								<div class="col-lg-5 col-md-5" style="margin-bottom: -10px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="ToDate">To:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<div class="input-group date" id="datetimepicker2">\
											<input type="text" class="form-control inputdate" id="ToDate" name="ToDate" />\
											<span class="input-group-addon">\
												<span class="glyphicon glyphicon-calendar"></span>\
											</span>\
										</div>\
									</div>\
								</div>\
							</div>\
						</row>\
						<row>\
							<div class="form-group">\
								<div class="col-lg-5 col-md-5">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="selectvendor">Label:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<select class="form-control" id="selectvendor" name="selectvendor">\
											<option value="">All</option>\
										</select>\
									</div>\
								</div>\
								<div class="col-md-1 col-lg-1 form-group" style="width:4px; margin-bottom: -10px;">&nbsp;</div>\
								<div class="col-lg-5 col-md-5" style="margin-bottom: -10px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="CheckNo">Check#:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
									<input type="text" class="form-control" id="CheckNo" placeholder="Enter Check#" name="CheckNo">\
									</div>\
								</div>\
							</div>\
						</row>\
						<row>\
							<div class="form-group">\
								<div class="col-lg-5 col-md-5">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="selectsalesperson">Sales:</label>\
									</div>\
									<div class="col-lg-9 col-md-9 salespersonlist">\
										<select class="form-control" id="selectsalesperson" name="selectsalesperson">\
											<option value=""></option>\
										</select>\
									</div>\
								</div>\
								<div class="col-md-1 col-lg-1 form-group" style="width:4px; margin-bottom: -10px;">&nbsp;</div>\
								<div class="col-lg-5 col-md-5">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="InvoiceNo">Invoice#:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<input type="text" class="form-control" id="InvoiceNo" placeholder="Enter Invoice#" name="InvoiceNo">\
									</div>\
								</div>\
							</div>\
						</row>\
						<row>\
							<div class="form-group">\
								<div class="col-lg-5 col-md-5">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="Description">Comments:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<input type="text" class="form-control" id="Description" placeholder="Enter Comment" name="Description">\
									</div>\
								</div>\
							</div>\
						</row>\
						<row>\
							<div class="form-group">\
								<div class="col-lg-10 col-md-10">\
									<div class="col-lg-2 col-md-2 categorylabel">\
										<label class="control-label" for="Category">Category:</label>\
									</div>\
									<div class="col-lg-10 col-md-10 categorylist">\
									</div>\
								</div>\
							</div>\
						</row>\
						<row>\
							<div class="form-group">\
								<div class="col-lg-12 col-md-12">\
									<div class="h3">\
										<button type="submit" class="btn btn-info" id="SearchInvoice"><span class="glyphicon glyphicon-search"></span> Search</button>\
										<button type="button" class="btn btn-success" id="AddInvoice"><i class="fa fa-plus-circle"></i> Add Invoice</button>\
									</div>\
								</div>\
							</div>\
						</row>\
				</form>\
			</div>\
			<div class="panel-body invoicespanel">\
				<div class="col-md-12 col-lg-12" style="max-height:500px;overflow:auto;">\
				<table class="table table-responsive table-striped table-condensed" id="tblInvoice">\
				<thead class="bg-success">\
				</thead>\
				<tbody>\
				</tbody>\
				</table>\
				</div>\
			</div>\
			</div>';
	}
	
	function buildViewAllExpensesDiv() {
		return '<div class="panel panel-info">\
			<div class="panel-heading">All Expenses Overview</div>\
			<div class="panel-body">\
				<form id="viewallexpenses_form" name="viewallexpenses_form" method="post" class="well form-horizontal">\
					<row>\
						<div class="form-group">\
							<div class="col-lg-5 col-md-5">\
								<div class="col-lg-3 col-md-3"><label class="control-label" for="ExpFromDate">From:</label></div>\
								<div class="col-lg-9 col-md-9">\
									<div class="input-group date" id="datetimepicker1">\
										<input type="text" class="form-control inputdate" id="ExpFromDate" name="ExpFromDate" />\
										<span class="input-group-addon">\
											<span class="glyphicon glyphicon-calendar"></span>\
										</span>\
									</div>\
								</div>\
							</div>\
							<div class="col-md-1 col-lg-1 form-group" style="width:4px; margin-bottom: -10px;">&nbsp;</div>\
							<div class="col-lg-5 col-md-5" style="margin-bottom: -10px;">\
								<div class="col-lg-3 col-md-3">\
									<label class="control-label" for="ExpToDate">To:</label>\
								</div>\
								<div class="col-lg-9 col-md-9">\
									<div class="input-group date" id="datetimepicker2">\
										<input type="text" class="form-control inputdate" id="ExpToDate" name="ExpToDate" />\
										<span class="input-group-addon">\
											<span class="glyphicon glyphicon-calendar"></span>\
										</span>\
									</div>\
								</div>\
							</div>\
						</div>\
					</row>\
					<row>\
						<div class="form-group">\
							<div class="col-lg-5 col-md-5" style="margin-bottom: -10px;">\
								<div class="col-lg-3 col-md-3">\
									<label class="control-label" for="allexpensetypes">Expense Types:</label>\
								</div>\
								<div class="col-lg-9 col-md-9" style="margin-top: -5px;">\
									<select class="form-control selectpicker" multiple id="allexpensetypes" name="allexpensetypes">\
									</select>\
								</div>\
							</div>\
						</div>\
					</row>\
					<row>\
						<div class="form-group">\
							<div class="col-lg-12 col-md-12">\
								<div class="h3">\
									<button type="submit" class="btn btn-info" id="SearchExpense"><span class="glyphicon glyphicon-search"></span> Search</button>\
								</div>\
							</div>\
						</div>\
					</row>\
				</form>\
			</div>\
			<div class="panel-body allexpensespanel">\
				<div class="col-md-12 col-lg-12" style="overflow:auto;">\
				<table class="table table-responsive table-striped table-condensed" id="tblAllExpenses">\
				<thead class="bg-success">\
				</thead>\
				<tbody>\
				</tbody>\
				</table>\
				</div>\
				<div class="col-md-12 col-lg-12 totalexpcountrow">\
				</div>\
			</div>\
			</div>';
	}
	
	function buildLoadInvoiceDiv()
	{
		return '<div class="panel panel-info">\
		<div class="panel-heading">Import Invoice to Clover<span class="bg-danger" style="font-weight: bold;"> (The invoice files need to be uploaded beforehand)</span><a href="#" data-toggle="popover" data-placement="bottom" data-trigger="hover" data-content="Please contact us at rickyx@game838.com or (770)823-2541 for more details."> <span class="glyphicon glyphicon-info-sign"></span></a></div>\
			<div class="panel-body">\
				<form id="inv_loadform" name="inv_loadform" method="post" class="well form-horizontal">\
					<row>\
						<div class="form-group">\
							<div class="col-lg-5 col-md-5">\
								<div class="col-lg-3 col-md-3"><label class="control-label" for="InvoiceFromDate">From:</label></div>\
								<div class="col-lg-9 col-md-9">\
									<div class="input-group date" id="datetimepicker1">\
										<input type="text" class="form-control inputdate" id="InvoiceFromDate" name="InvoiceFromDate" />\
										<span class="input-group-addon">\
											<span class="glyphicon glyphicon-calendar"></span>\
										</span>\
									</div>\
								</div>\
							</div>\
							<div class="col-md-1 col-lg-1 form-group" style="width:4px; margin-bottom: -10px;">&nbsp;</div>\
							<div class="col-lg-5 col-md-5" style="margin-bottom: -10px;">\
								<div class="col-lg-3 col-md-3">\
									<label class="control-label" for="InvoiceToDate">To:</label>\
								</div>\
								<div class="col-lg-9 col-md-9">\
									<div class="input-group date" id="datetimepicker2">\
										<input type="text" class="form-control inputdate" id="InvoiceToDate" name="InvoiceToDate" />\
										<span class="input-group-addon">\
											<span class="glyphicon glyphicon-calendar"></span>\
										</span>\
									</div>\
								</div>\
							</div>\
						</div>\
					</row>\
					<row>\
						<div class="form-group">\
							<div class="col-lg-5 col-md-5">\
								<div class="col-lg-3 col-md-3">\
									<label class="control-label" for="selectvendor">Label:</label>\
								</div>\
								<div class="col-lg-9 col-md-9">\
									<select class="form-control" id="selectvendor" name="selectvendor">\
										<option value="">-- select vendor --</option>\
									</select>\
								</div>\
							</div>\
							<div class="col-md-1 col-lg-1 form-group" style="width:4px; margin-bottom: -10px;">&nbsp;</div>\
							<div class="col-lg-5 col-md-5" style="margin-bottom: -10px;">\
								<div class="col-lg-3 col-md-3">\
									<label class="control-label" for="CheckNo">Check#:</label>\
								</div>\
								<div class="col-lg-9 col-md-9">\
								<input type="text" class="form-control" id="CheckNo" placeholder="Enter Check#" name="CheckNo">\
								</div>\
							</div>\
						</div>\
					</row>\
					<row>\
						<div class="form-group">\
							<div class="col-lg-5 col-md-5" style="margin-bottom: -10px;">\
								<div class="col-lg-3 col-md-3">\
									<label class="control-label" for="newstockcategory">Category:</label>\
								</div>\
								<div class="col-lg-9 col-md-9" style="margin-top: -10px;">\
									<select class="form-control selectpicker" multiple id="newstockcategory" name="stockcategory">\
									</select>\
								</div>\
							</div>\
							<div class="col-md-1 col-lg-1 form-group" style="width:4px; margin-bottom: -10px;">&nbsp;</div>\
							<div class="col-lg-5 col-md-5">\
								<div class="col-lg-3 col-md-3">\
									<label class="control-label" for="InvoiceNo">Invoice#:</label>\
								</div>\
								<div class="col-lg-9 col-md-9">\
									<input type="text" class="form-control" id="InvoiceNo" placeholder="Enter Invoice#" name="InvoiceNo">\
								</div>\
							</div>\
						</div>\
					</row>\
					<row>\
						<div class="form-group">\
							<div class="col-lg-5 col-md-5">\
								<div class="col-lg-3 col-md-3">\
									<label class="control-label" for="InvoiceTotalAmount">Amount:</label>\
								</div>\
								<div class="col-lg-9 col-md-9">\
								<input type="text" class="form-control" id="InvoiceTotalAmount" placeholder="Enter Amount" name="InvoiceTotalAmount">\
								</div>\
							</div>\
							<div class="col-md-1 col-lg-1 form-group" style="width:4px; margin-bottom: -10px;">&nbsp;</div>\
							<div class="col-lg-5 col-md-5">\
								<div class="col-lg-3 col-md-3">\
									<label class="control-label" for="Description">Comments:</label>\
								</div>\
								<div class="col-lg-9 col-md-9">\
									<input type="text" class="form-control" id="Description" placeholder="Enter Comment" name="Description">\
								</div>\
							</div>\
						</div>\
					</row>\
					<row>\
						<div class="form-group">\
							<div class="col-lg-12 col-md-12">\
								<div class="h3">\
									<button type="submit" class="btn btn-info" id="SearchInvoice"><span class="glyphicon glyphicon-search"></span> Search</button>\
								</div>\
							</div>\
						</div>\
					</row>\
				</form>\
			</div>\
			<div class="panel-body invoicespanel">\
			<row>\
				<div class="form-group col-md-12 col-lg-12" id="toolbar">\
				  <button id="release" class="btn btn-success" disabled>\
					<i class="glyphicon glyphicon-success"></i> Release </button>\
				</div></row>\
			<row>\
				<div class="col-md-12 col-lg-12 table-responsive" style="max-height:500px;overflow:auto;">\
					<table class="table table-striped table-condensed" id="tblLoadInvoice">\
					<thead class="bg-success">\
					</thead>\
					<tbody>\
					</tbody>\
					</table>\
				</div></row>\
			</div>\
			</div>';
	}
	
	function buildImportInvoiceDiv()
	{
		return '<div class="panel panel-info">\
		<div class="panel-heading">Import Invoice File<span class="bg-danger" style="font-weight: bold;"> (The import files need to be normalized as required)</span><a href="#" data-toggle="popover" data-placement="bottom" data-trigger="hover" data-content="Please contact us at rickyx@game838.com or (770)823-2541 for more details."> <span class="glyphicon glyphicon-info-sign"></span></a></div>\
			<div class="panel-body">\
				<form id="inv_importform" name="inv_importform" method="post" class="well form-horizontal">\
						<row>\
							<div class="form-group">\
								<div class="col-lg-5 col-md-5">\
									<div class="col-lg-3 col-md-3"><label class="control-label" for="ImportDate">Date:</label></div>\
									<div class="col-lg-9 col-md-9">\
										<div class="input-group date" id="datetimepicker13">\
											<input type="text" class="form-control inputdate" id="ImportDate" name="ImportDate" />\
											<span class="input-group-addon">\
												<span class="glyphicon glyphicon-calendar"></span>\
											</span>\
										</div>\
									</div>\
								</div>\
							</div>\
						</row>\
						<row>\
							<div class="form-group validatevendor">\
								<div class="col-lg-5 col-md-5">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="selectvendor">Label:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<select class="form-control" id="selectvendor" name="selectvendor">\
											<option value="">--select a vendor--</option>\
										</select>\
									</div>\
								</div>\
							</div>\
						</row>\
						<row>\
							<div class="alert alert-danger collapse vendorerror">\
							You MUST select a vendor.\
							<a href="#" class="close" aria-label="close">&times;</a>\
							</div>\
						</row>\
						<row>\
							<div class="form-group">\
								<div class="col-lg-12 col-md-12">\
									<form enctype="multipart/form-data">\
										<div class="file-loading">\
											<input id="Pdf" name="Pdf" type="file">\
										</div>\
									</form>\
								</div>\
							</div>\
						</row>\
				</form>\
			</div>\
			<div class="panel-body invoicespanel">\
				<div class="col-md-12 col-lg-12" style="max-height:500px;overflow:auto;">\
				<table class="table table-responsive table-striped table-condensed" id="tblInvoice">\
				<thead class="bg-success">\
				</thead>\
				<tbody>\
				</tbody>\
				</table>\
				</div>\
			</div>\
			</div>';
	}
	
	function buildVendorDiv(response)
	{
		return '<div class="panel panel-info">\
			<div class="panel-heading">Vendor Information</div>\
			<div class="panel-body">\
				<form id="vendorform" name="vendorform" method="post" class="well form-horizontal">\
					<div class="information">\
						<row>\
							<div class="form-group">\
								<div class="col-lg-6 col-md-6">\
									<div class="col-lg-4 col-md-4"><label class="control-label" for="VendorName">Vendor Name:</label></div>\
									<div class="col-lg-8 col-md-8">\
										<input type="text" class="form-control" id="VendorName" placeholder="Enter VendorName" name="VendorName" value="'+response.VendorName+'">\
										<span class="VendorCreated">(modified on '+response.Modified+')</span>\
									</div>\
								</div>\
							</div>\
						</row>\
						<row>\
							<div class="form-group">\
								<div class="col-lg-6 col-md-6">\
									<div class="col-lg-4 col-md-4">\
										<label class="control-label" for="SalesPerson">Sales Person:</label>\
									</div>\
									<div class="col-lg-8 col-md-8 saleslist">\
									</div>\
								</div>\
							</div>\
						</row>\
						<row>\
							<div class="form-group">\
								<div class="col-lg-6 col-md-6">\
									<div class="col-lg-5 col-md-5">\
										<label class="control-label" for="Category">Category:</label>\
									</div>\
									<div class="col-lg-7 col-md-7 categorylist">\
									</div>\
								</div>\
							</div>\
						</row>\
						<row>\
							<div class="col-md-12 form-group">\
								<div class="btn-group">\
									<div class="h3">\
										<button type="submit" class="btn btn-success" id="UpdateVendor">Update</button>\
										<button type="button" class="btn btn-danger" id="DeleteVendor">Delete</button>\
									</div>\
								</div>\
							</div>\
						</row>\
					</div>\
					<input type="hidden" id="selvendorid" value="'+response.VendorId+'"/>\
				</form>\
			</div></div>';
	}
	
	function buildCategoryDiv(response)
	{
		return '<div class="panel panel-info">\
			<div class="panel-heading">Category Information</div>\
			<div class="panel-body">\
				<form id="categoryform" name="categoryform" method="post" class="well form-horizontal">\
					<div class="information">\
						<row>\
							<div class="form-group">\
								<div class="col-lg-6 col-md-6">\
									<div class="col-lg-5 col-md-5"><label class="control-label" for="CategoryName">Category Name:</label></div>\
									<div class="col-lg-7 col-md-7">\
										<input type="text" class="form-control text-left" id="CategoryName" placeholder="Enter CategoryName" name="CategoryName" value="'+response.CatName+'">\
									</div>\
								</div>\
							</div>\
						</row>\
						<row>\
							<div class="col-md-12 form-group">\
								<div class="btn-group">\
									<div class="h3">\
										<button type="submit" class="btn btn-success" id="UpdateCategory">Update</button>\
										<button type="button" class="btn btn-danger" id="DeleteCategory">Delete</button>\
									</div>\
								</div>\
							</div>\
						</row>\
					</div>\
					<input type="hidden" id="selcategoryid" value="'+response.CatId+'"/>\
				</form>\
			</div></div>';
	}
	
	function buildSalespersonModal(response)
	{
		return '<div class="modal fade" id="SalesPersonDialog" data-backdrop="static" data-keyboard="false" role="dialog">\
			<div class="modal-dialog">\
				<div class="modal-content" style="margin-top:30px;">\
					<div class="modal-header text-center"><button type="button" class="close" data-dismiss="modal" aria-hidden="true">X</button><label>Sales Person Information</label></div>\
					<div class="modal-body">\
						<form class="form-horizontal" role="form" id="salespersonform">\
							<div class="form-group">\
								<div class="col-lg-6 col-md-6">\
									<div class="col-lg-4 col-md-4"><label class="control-label" for="SalesPersonName">Name:</label></div>\
									<div class="col-lg-8 col-md-8">\
										<input type="text" class="form-control text-left" id="SalesPersonName" placeholder="Enter Sales Name" name="SalesPersonName" value="'+response.SalesPersonName+'">\
									</div>\
								</div>\
								<div class="col-lg-6 col-md-6">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="SalesCellPhone">Cell#:</label>\
									</div>\
									<div class="col-lg-9 col-md-9" style="margin-bottom: -10px;">\
										<input type="text" class="form-control text-left" id="SalesCellPhone" placeholder="Enter Cellphone Number" name="SalesCellPhone" value="'+response.SalesCellPhone+'">\
									</div>\
								</div>\
							</div>\
							<div class="form-group">\
								<div class="col-lg-6 col-md-6">\
									<div class="col-lg-4 col-md-4">\
										<label class="control-label" for="SalesOfficePhone">Office#: </label>\
									</div>\
									<div class="col-lg-8 col-md-8">\
										<input type="text" class="form-control text-left" id="SalesOfficePhone" placeholder="Enter Office Phone Number" name="SalesOfficePhone" value="'+response.SalesOfficePhone+'">\
									</div>\
								</div>\
								<div class="col-lg-6 col-md-6">\
										<div class="col-lg-3 col-md-3">\
											<label class="control-label" for="SalesEmail">Email:</label>\
										</div>\
										<div class="col-lg-9 col-md-9">\
											<input type="text" class="form-control text-left" id="SalesEmail"\
												   placeholder="Enter Sales Email" name="SalesEmail" value="'+response.SalesEmail+'">\
										</div>\
								</div>\
							</div>\
							<div class="modal-footer" style="text-align: center;">\
						<button type="button" class="btn btn-default" data-dismiss="modal">Cancel</button>\
						<button type="submit" class="btn btn-success" id="UpdateSalesperson">Submit</button>\
					</div>\
						</form>\
					</div>\
				</div>\
			</div>\
			</div>';			
	}	
	
	function buildInvoiceModal()
	{
		return '<div class="modal fade" id="InvoiceDialog" data-backdrop="static" data-keyboard="false" role="dialog">\
			<div class="modal-dialog">\
				<div class="modal-content" style="margin-top:10px;">\
					<div class="modal-header text-center"><button type="button" class="close" data-dismiss="modal" aria-hidden="true">X</button><label>New Invoice</label></div>\
					<div class="modal-body">\
						<form class="form-horizontal" role="form" id="newinvoice_form" autocomplete="off">\
							<div class="form-group">\
								<div class="col-lg-6 col-md-6">\
									<div class="col-lg-3 col-md-3"><label class="control-label" for="InvoiceDate">Date:</label></div>\
									<div class="col-lg-9 col-md-9">\
										<div class="input-group date" id="datetimepicker1">\
											<input type="text" class="form-control inputdate" id="InvoiceDate" name="InvoiceDate" />\
											<span class="input-group-addon">\
												<span class="glyphicon glyphicon-calendar"></span>\
											</span>\
										</div>\
									</div>\
								</div>\
								<div class="col-lg-6 col-md-6" style="margin-bottom: -10px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="newinvcategory">Category:</label>\
									</div>\
									<div class="col-lg-9 col-md-9" style="margin-top: -10px;">\
										<select class="form-control selectpicker" multiple id="newinvcategory" name="newinvcategory">\
										</select>\
									</div>\
								</div>\
							</div>\
							<div class="form-group">\
								<div class="col-lg-6 col-md-6">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="Vendor">Label:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<select class="form-control" id="newinvvendor" name="newinvvendor">\
											<option value=""></option>\
										</select>\
									</div>\
								</div>\
								<div class="col-lg-6 col-md-6" style="margin-bottom: -10px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="NewInvCheckNo">Check#:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
									<input type="text" class="form-control" id="NewInvCheckNo" placeholder="Enter Check#" name="NewInvCheckNo">\
									</div>\
								</div>\
							</div>\
							<div class="form-group">\
								<div class="col-lg-6 col-md-6">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="NewInvSalesPerson">Sales:</label>\
									</div>\
									<div class="col-lg-9 col-md-9 salespersonlist">\
										<select class="form-control" id="newinvsalesperson" name="newinvsalesperson">\
											<option value=""></option>\
										</select>\
									</div>\
								</div>\
								<div class="col-lg-6 col-md-6" style="margin-bottom: -10px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="NewInvoiceNo">Invoice#:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
									<input type="text" class="form-control" id="NewInvoiceNo" placeholder="Enter Invoice#" name="NewInvoiceNo">\
									</div>\
								</div>\
							</div>\
							<div class="form-group">\
								<div class="col-lg-6 col-md-6">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="NewInvoiceAmount">Amount:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<input type="text" class="form-control" id="NewInvoiceAmount" placeholder="Enter Amount" name="NewInvoiceAmount">\
									</div>\
								</div>\
								<div class="col-lg-6 col-md-6" style="margin-bottom: -10px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="NewInvoiceNotes">Notes:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
									<input type="text" class="form-control" id="NewInvoiceNotes" placeholder="Enter Notes" name="NewInvoiceNotes">\
									</div>\
								</div>\
							</div>\
							<div class="modal-footer" style="text-align: center;">\
								<button type="button" class="btn btn-default" data-dismiss="modal">Cancel</button>\
								<button type="submit" class="btn btn-success" id="AddNewInvoice">Submit</button>\
							</div>\
						</form>\
					</div>\
				</div>\
				</div>\
			</div>';
	}
	
	function buildStockModal()
	{
		return '<div class="modal fade" id="StockDialog" data-backdrop="static" data-keyboard="false" role="dialog">\
			<div class="modal-dialog">\
				<div class="modal-content" style="margin-top:10px;">\
					<div class="modal-header text-center"><button type="button" class="close" data-dismiss="modal" aria-hidden="true">X</button><label><span id="action"></span> Item</label></div>\
					<div class="modal-body">\
						<form class="form-horizontal" role="form" id="stock_form" autocomplete="off">\
							<div class="form-group">\
								<div class="col-lg-6 col-md-6">\
									<div class="col-lg-3 col-md-3"><label class="control-label" for="InvoiceDate">Name:</label></div>\
									<div class="col-lg-9 col-md-9">\
										<input type="text" class="form-control" id="itemname" placeholder="Enter item Name" name="itemname">\
									</div>\
								</div>\
								<div class="col-lg-6 col-md-6" style="margin-bottom: -10px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="itemprice">Price:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<input type="text" class="form-control" id="itemprice" placeholder="Enter Price" name="itemprice">\
									</div>\
								</div>\
							</div>\
							<div class="form-group">\
								<div class="col-lg-6 col-md-6">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="itemcost">Cost:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<input type="text" class="form-control" id="itemcost" placeholder="Enter Cost" name="itemcost">\
									</div>\
								</div>\
								<div class="col-lg-6 col-md-6" style="margin-bottom: -10px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="quantity">Quantity:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<input type="text" class="form-control" id="quantity" placeholder="Enter Quantity" name="quantity">\
									</div>\
								</div>\
							</div>\
							<div class="form-group">\
								<div class="col-lg-6 col-md-6">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="productcode">UPC:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<input type="text" class="form-control" id="productcode" placeholder="Scan Product Code" name="productcode">\
									</div>\
								</div>\
								<div class="col-lg-6 col-md-6" style="margin-bottom: -10px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="sku">Sku:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<input type="text" class="form-control" id="sku" placeholder="Enter Sku" name="sku">\
									</div>\
								</div>\
							</div>\
							<div class="form-group">\
								<div class="col-lg-6 col-md-6">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="newstockcategory">Category:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<select class="form-control" id="newstockcategory" name="stockcategory">\
											<option value=""></option>\
										</select>\
									</div>\
								</div>\
								<div class="col-lg-6 col-md-6" style="margin-bottom: -10px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="label">Label:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<select class="form-control" id="selectvendor" name="selectvendor">\
											<option value=""></option>\
										</select>\
									</div>\
								</div>\
							</div>\
							<div class="modal-footer" style="text-align: center;">\
								<button type="button" class="btn btn-default" data-dismiss="modal">Cancel</button>\
								<button type="submit" class="btn btn-success" id="saveItem">Submit</button>\
							</div>\
							<input type="hidden" id="itemid" />\
						</form>\
					</div>\
				</div>\
				</div>\
			</div>';
	}
	
	function buildCashModal()
	{
		return '<div class="modal fade" id="CashDialog" data-backdrop="static" data-keyboard="false" role="dialog">\
			<div class="modal-dialog">\
				<div class="modal-content" style="margin-top:10px;">\
					<div class="modal-header text-center"><button type="button" class="close" data-dismiss="modal" aria-hidden="true">X</button><label>Add Cash</label></div>\
					<div class="modal-body">\
						<form class="form-horizontal" role="form" id="addcash_form" autocomplete="off">\
							<div class="form-group">\
								<div class="col-lg-6 col-md-6">\
									<div class="col-lg-3 col-md-3"><label class="control-label" for="NewCashDate">Date:</label></div>\
									<div class="col-lg-9 col-md-9">\
										<div class="input-group date">\
											<input type="text" class="form-control inputdate" id="NewCashDate" name="NewCashDate" />\
											<span class="input-group-addon">\
												<span class="glyphicon glyphicon-calendar"></span>\
											</span>\
										</div>\
									</div>\
								</div>\
								<div class="col-lg-6 col-md-6" style="margin-bottom: -10px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="NewCashAmount">Amount:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<input type="text" class="form-control" id="NewCashAmount" placeholder="Enter Amount" name="NewCashAmount">\
									</div>\
								</div>\
							</div>\
							<div class="form-group">\
								<div class="col-lg-6 col-md-6" style="margin-bottom: -10px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="NewCashNotes">Notes:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
									<input type="text" class="form-control" id="NewCashNotes" placeholder="Enter Notes" name="NewCashNotes">\
									</div>\
								</div>\
							</div>\
							<div class="modal-footer" style="text-align: center;">\
								<button type="button" class="btn btn-default" data-dismiss="modal">Cancel</button>\
								<button type="submit" class="btn btn-success" id="AddNewCash">Submit</button>\
							</div>\
						</form>\
					</div>\
				</div>\
				</div>\
			</div>';
	}
	
	function buildExpenseTypeModal()
	{
		return '<div class="modal fade" id="ExpenseTypeDialog" data-backdrop="static" data-keyboard="false" role="dialog">\
			<div class="modal-dialog">\
				<div class="modal-content" style="margin-top:10px;">\
					<div class="modal-header text-center"><button type="button" class="close" data-dismiss="modal" aria-hidden="true">X</button><label>Add Expense Type</label></div>\
					<div class="modal-body">\
						<form class="form-horizontal" role="form" id="addexpensetype_form" autocomplete="off">\
							<div class="form-group">\
								<div class="col-lg-6 col-md-6">\
									<div class="col-lg-3 col-md-3"><label class="control-label" for="NewExpTypeDate">Date:</label></div>\
									<div class="col-lg-9 col-md-9">\
										<div class="input-group date">\
											<input type="text" class="form-control inputdate" id="NewExpTypeDate" name="NewExpTypeDate" />\
											<span class="input-group-addon">\
												<span class="glyphicon glyphicon-calendar"></span>\
											</span>\
										</div>\
									</div>\
								</div>\
								<div class="col-lg-6 col-md-6" style="margin-bottom: -10px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="NewExpTypeName">Name:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<input type="text" class="form-control" id="NewExpTypeName" placeholder="Enter Name" name="NewExpTypeName">\
									</div>\
								</div>\
							</div>\
							<div class="form-group">\
								<div class="col-lg-6 col-md-6" style="margin-bottom: -10px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="NewExpTypeNotes">Notes:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
									<input type="text" class="form-control" id="NewExpTypeNotes" placeholder="Enter Notes" name="NewExpTypeNotes">\
									</div>\
								</div>\
							</div>\
							<div class="modal-footer" style="text-align: center;">\
								<button type="button" class="btn btn-default" data-dismiss="modal">Cancel</button>\
								<button type="submit" class="btn btn-success" id="AddNewCash">Submit</button>\
							</div>\
						</form>\
					</div>\
				</div>\
				</div>\
			</div>';
	}
	
	function buildExpenseModal()
	{
		return '<div class="modal fade" id="ExpenseDialog" data-backdrop="static" data-keyboard="false" role="dialog">\
			<div class="modal-dialog">\
				<div class="modal-content" style="margin-top:10px;">\
					<div class="modal-header text-center"><button type="button" class="close" data-dismiss="modal" aria-hidden="true">X</button><label>Add <span id="expenseType"></span> Expense</label></div>\
					<div class="modal-body">\
						<form class="form-horizontal" role="form" id="addexpense_form" autocomplete="off">\
							<div class="form-group">\
								<div class="col-lg-6 col-md-6">\
									<div class="col-lg-3 col-md-3"><label class="control-label" for="NewExpenseDate">Date:</label></div>\
									<div class="col-lg-9 col-md-9">\
										<div class="input-group date">\
											<input type="text" class="form-control inputdate" id="NewExpenseDate" name="NewExpenseDate" />\
											<span class="input-group-addon">\
												<span class="glyphicon glyphicon-calendar"></span>\
											</span>\
										</div>\
									</div>\
								</div>\
								<div class="col-lg-6 col-md-6" style="margin-bottom: -10px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="NewExpenseAmount">Amount:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
										<input type="text" class="form-control" id="NewExpenseAmount" placeholder="Enter Amount" name="NewExpenseAmount">\
									</div>\
								</div>\
							</div>\
							<div class="form-group">\
								<div class="col-lg-6 col-md-6" style="margin-bottom: -10px;">\
									<div class="col-lg-3 col-md-3">\
										<label class="control-label" for="NewExpenseNotes">Notes:</label>\
									</div>\
									<div class="col-lg-9 col-md-9">\
									<input type="text" class="form-control" id="NewExpenseNotes" placeholder="Enter Notes" name="NewExpenseNotes">\
									</div>\
								</div>\
							</div>\
							<div class="modal-footer" style="text-align: center;">\
								<button type="button" class="btn btn-default" data-dismiss="modal">Cancel</button>\
								<button type="submit" class="btn btn-success" id="AddNewExpense">Submit</button>\
							</div>\
						</form>\
					</div>\
				</div>\
				</div>\
			</div>';
	}
	
	function calcInventoryEvent()
	{
		var curdate = new Date();
		curdate = moment().format('YYYY-MM-DD');		
		$('#CurrentDate').val(curdate);
		loadCalendar();
		var statusObj = {};
		var listOfCategory = getCloverAllCategory(merchantinfo.mid, merchantinfo.oauth, statusObj, processCallBack, null);
		var listOfTag = getCloverAllTagsReq(merchantinfo.mid, merchantinfo.oauth, statusObj, processCallBack, null);
		//var etc = $('#tblStock').elementToCSV();
		$('#stock_eval_form').formValidation({
			framework: 'bootstrap',
			excluded: ':disabled, :hidden, :not(:visible)',
			feedbackIcons: {
				valid: 'glyphicon glyphicon-ok',
				invalid: 'glyphicon glyphicon-remove',
				validating: 'glyphicon glyphicon-refresh'
			},
			trigger: 'blur',
			fields: {
				CurrentDate: {
						row: '.col-md-9',
						validators: {
							notEmpty: {
								message: 'Please enter date'
							}
						}
					}
			}
		})
		.on('success.form.fv', function (e) {
			e.preventDefault();
			submitEvent('calculate', 'stock');
		});
	}
	function processUPCScan()
	{
		var barcode = '';
		var interval;
		document.addEventListener('keydown', function(evt) {
			/*if (evt.code === 'F12') {
				evt.preventDefault();
			}*/
			if (interval){
				clearInterval(interval);
			}
			if (evt.code === 'Digit0' && $('#StockDialog').length>0) {
				if (barcode){
					if( evt.target.nodeName == "INPUT" || evt.target.id == "productcode" ) {
						$('#productcode').val(barcode);
						evt.preventDefault();
					}
				}
				barcode = '';
				return;
			}
			else if (evt.code === 13) { // when scanning upc in add/update item dialog, the enter key will not be fired.
				evt.preventDefault();
			}
			if (evt.key !== 'Shift'){
				barcode += evt.key;
			}
			interval = setInterval(() => barcode = '', 20);
		});
	}
	function searchInventoryEvent()
	{
		$('.has-clear input[type="text"]').on('input propertychange', function() {
		  var $this = $(this);
		  var visible = Boolean($this.val());
		  $this.siblings('.form-control-clear').toggleClass('hidden', !visible);
		}).trigger('propertychange');
		$('.has-label-clear input[type="text"]').on('input propertychange', function() {
		  var $this = $(this);
		  var visible = Boolean($this.val());
		  $this.siblings('.label-control-clear').toggleClass('hidden', !visible);
		}).trigger('propertychange');
		
		$('.form-control-clear').click(function() {
		  $(this).siblings('input[type="text"]').val('')
		    .trigger('propertychange').focus();
		  $('.searchstock').prop("disabled", true);
		});
		$('.label-control-clear').click(function() {
		  $(this).siblings('input[type="text"]').val('')
		    .trigger('propertychange').focus();
		  $('.searchlabel').prop("disabled", true);
		});
		var curdate = new Date();
		curdate = moment().format('YYYY-MM-DD');
		$('#StockRecordDate').val(curdate);
		loadCalendar();
		$('#SrchTerm').keyup(function() {
			if ($('#SrchTerm').length > 0 && $('#SrchTerm').val() != '') {
				$('.searchstock').prop("disabled", false);
			}
			else
				$('.searchstock').prop("disabled", true);
		});
		$('#SrchLabel').keyup(function() {
			if ($('#SrchLabel').length > 0 && $('#SrchLabel').val() != '') {
				$('.searchlabel').prop("disabled", false);
			}
			else
				$('.searchlabel').prop("disabled", true);
		});
		addItemEvent();
		$('#stock_track_form').formValidation({
			framework: 'bootstrap',
			excluded: ':disabled, :hidden, :not(:visible)',
			feedbackIcons: {
				valid: 'glyphicon glyphicon-ok',
				invalid: 'glyphicon glyphicon-remove',
				validating: 'glyphicon glyphicon-refresh'
			},
			trigger: 'blur',
			fields: {
				/*StockRecordDate: {
					row: '.col-md-5',
					validators: {
						notEmpty: {
							message: 'Please enter search date'
						}
					}
				},*/
				/*SrchTerm: {
					row: '.col-md-6',
					validators: {
						callback: {
							callback: function (value, validator, $field) {
								if (value === '' && $('#SrchLabel').val() === '') {
									return {
										valid: false,
										message: 'Please enter search keyword'
									};
								}
								return true;
							}
						}
					}
				}*/
			}
		})
		.on('success.form.fv', function (e){
			e.preventDefault();
			if (validateSearchDate() && validateSearchField())
				submitEvent('search', 'stock');
			else
				return false;
		});
		if (validateSearchDate())
			submitEvent('search', 'stock');
	}
	
	function addItemEvent()
	{
		$('#addItem').click(function() {
			$('#StockDialog').remove();
			var modalInvoice = buildStockModal();
			$(document.body).append(modalInvoice);
			$("#StockDialog").modal("show");
			$('#action').text('Add');
			var statusObj = {};
			var listOfCategory = getCloverAllCategory(merchantinfo.mid, merchantinfo.oauth, statusObj, processCallBack, 'add-item');
			var listOfTag = getCloverAllTagsReq(merchantinfo.mid, merchantinfo.oauth, statusObj, processCallBack, 'add-item');
			
			$('#stock_form').formValidation({
				framework: 'bootstrap',
				excluded: ':disabled, :hidden, :not(:visible)',
				feedbackIcons: {
					valid: 'glyphicon glyphicon-ok',
					invalid: 'glyphicon glyphicon-remove',
					validating: 'glyphicon glyphicon-refresh'
				},
				trigger: 'blur',
				fields: {
					itemname: {
						row: '.col-md-9',
						validators: {
							notEmpty: {
								message: 'Please enter item name'
							}
						}
					},
					itemprice: {
						row: '.col-md-9',
						validators: {
							notEmpty: {
								message: 'Please enter price'
							},
							numeric: {
								message: 'The input is not a numeric value',
								thousandsSeparator: '',
								decimalSeparator: '.'
							}
						}
					},
					itemcost: {
						row: '.col-md-9',
						validators: {
							notEmpty: {
								message: 'Please enter cost'
							},
							numeric: {
								message: 'The input is not a numeric value',
								thousandsSeparator: '',
								decimalSeparator: '.'
							}
						}
					},
					quantity: {
						row: '.col-md-9',
						validators: {
							notEmpty: {
								message: 'Please enter quantity'
							},
							integer: {
								message: 'The input is not valid'
							}
						}
					},
					/*stockcategory: {
						row: '.col-md-9',
						validators: {
							notEmpty: {
								message: 'Please select category'
							}
						}
					},
					selectvendor: {
						row: '.col-md-9',
						validators: {
							notEmpty: {
								message: 'Please select label'
							}
						}
					}*/
				}
			})
			.on('err.field.fv', function(e) {
			
			})
			.on('success.form.fv', function (e) {
				e.preventDefault();
				showConfirmModal('create', 'stock');
			});
		});
	}
	
	function validateSearchField()
	{
		var modalMessage = '<div class="modal" id="validateSearchFieldDialog" data-backdrop="static" data-keyboard="false" role="dialog">\
			<div class="modal-dialog">\
				<div class="modal-content" style="margin-top:120px;">\
					<div class="modal-body">\
						<p class="h4 responsemessage">\
						</p>\
					</div>\
					<div class="modal-footer" style="text-align: center;">\
						<button type="button" class="btn btn-warning" id="okButton" data-dismiss="modal">Close</button>\
					</div>\
				</div>\
			</div>\
			</div>';
		if ($('#validateSearchFieldDialog').hasClass('in'))
			$('#validateSearchFieldDialog').remove();
		if ($('#SrchTerm').val() === '' && $('#SrchLabel').val() === '')
		{
			$(document.body).append(modalMessage);
			$('p.responsemessage').addClass("alert alert-warning");
			$('p.responsemessage').html('At least one search input (name, label, upc) is required.');
			$("#validateSearchFieldDialog").modal("show");
			return false;
		}
		return true;
	}
	
	function validateSearchDate()
	{
		var modalMessage = '<div class="modal" id="validateSearchDateDialog" data-backdrop="static" data-keyboard="false" role="dialog">\
			<div class="modal-dialog">\
				<div class="modal-content" style="margin-top:120px;">\
					<div class="modal-body">\
						<p class="h4 responsemessage">\
						</p>\
					</div>\
					<div class="modal-footer" style="text-align: center;">\
						<button type="button" class="btn btn-warning" id="okButton" data-dismiss="modal">Close</button>\
					</div>\
				</div>\
			</div>\
			</div>';
		if ($('#validateSearchDateDialog').hasClass('in'))
			$('#validateSearchDateDialog').remove();
		if ($('#StockRecordDate').val() === '' || $('#StockRecordDate').val() === undefined)
		{
			$(document.body).append(modalMessage);
			$('p.responsemessage').addClass("alert alert-warning");
			$('p.responsemessage').html('Search date should be required.');
			$("#validateSearchDateDialog").modal("show");
			return false;
		}
		return true;
	}
	
	function addCashEvent()
	{
		var fromdate = new Date();
		var todate = new Date();
		fromdate = moment().add(-1,'d').startOf('day').format('YYYY-MM-DD h:mm a');
		todate = moment().add(-1,'d').endOf('day').format('YYYY-MM-DD h:mm a');	
		$('#CashFromDate').val(fromdate);
		$('#CashToDate').val(todate);
		loadDateTimeCalendar();
		
		$('#cash_searchform').formValidation({
			framework: 'bootstrap',
			excluded: ':disabled, :hidden, :not(:visible)',
			feedbackIcons: {
				valid: 'glyphicon glyphicon-ok',
				invalid: 'glyphicon glyphicon-remove',
				validating: 'glyphicon glyphicon-refresh'
			},
			trigger: 'blur',
			fields: {
				CashFromDate: {
					row: '.col-md-9',
					validators: {
						notEmpty: {
							message: 'Please enter from date'
						},
						callback: {
							callback: function (value, validator, $field) {
								var isvalid = true;
								if (!validateDates(value, $('#CashToDate').val())) {
									return {
										valid: false,
										message: 'From Date MUST be earlier than To Date'
									};
								}
								if ($('#CashToDate').val() != '')
									validator.updateStatus('CashToDate', validator.STATUS_VALID, 'callback');
								return true;
							}
						}
					}
				},
				CashToDate: {
					row: '.col-md-9',
					validators: {
						notEmpty: {
							message: 'Please enter to date'
						},
						callback: {
							callback: function (value, validator, $field) {
								var isvalid = true;
								if (!validateDates($('#CashFromDate').val(), value)) {
									return {
										valid: false,
										message: 'To Date MUST be later than From Date'
									};
								}
								if ($('#CashFromDate').val() != '')
									validator.updateStatus('CashFromDate', validator.STATUS_VALID, 'callback');
								return true;
							}
						}
					}
				}
			}
		})
		.on('success.form.fv', function (e) {
			e.preventDefault();
			submitEvent('view', 'cash');
		});
		
		$('#AddCash').click(function() {
			$('#CashDialog').remove();
			var modalCash = buildCashModal();
			$(document.body).append(modalCash);
			$("#CashDialog").modal("show");
			
			loadCalendar();
			
			$('#addcash_form').formValidation({
				framework: 'bootstrap',
				excluded: ':disabled, :hidden, :not(:visible)',
				feedbackIcons: {
					valid: 'glyphicon glyphicon-ok',
					invalid: 'glyphicon glyphicon-remove',
					validating: 'glyphicon glyphicon-refresh'
				},
				trigger: 'blur',
				fields: {
					NewCashDate: {
						row: '.col-md-9',
						validators: {
							notEmpty: {
								message: 'Please enter date'
							}
						}
					},
					NewCashAmount: {
						row: '.col-md-9',
						validators: {
							notEmpty: {
								message: 'Please enter cash amount'
							},
							numeric: {
								message: 'The input is not a numeric value',
								thousandsSeparator: '',
								decimalSeparator: '.'
							}
						}
					}
				}
			})
			.on('err.field.fv', function(e) {
			
			})
			.on('success.form.fv', function (e) {
				e.preventDefault();
				showConfirmModal('create', 'cash');
			});
		});
	}
	
	function addExpenseEvent(expType)
	{
		var fromdate = new Date();
		var todate = new Date();
		fromdate = moment().add(-1,'d').startOf('month').format('YYYY-MM-DD h:mm a');
		todate = moment().add(-1,'d').endOf('day').format('YYYY-MM-DD h:mm a');	
		$('#ExpFromDate').val(fromdate);
		$('#ExpToDate').val(todate);
		loadDateTimeCalendar();
		$('#expense_searchform').formValidation({
			framework: 'bootstrap',
			excluded: ':disabled, :hidden, :not(:visible)',
			feedbackIcons: {
				valid: 'glyphicon glyphicon-ok',
				invalid: 'glyphicon glyphicon-remove',
				validating: 'glyphicon glyphicon-refresh'
			},
			trigger: 'blur',
			fields: {
				ExpFromDate: {
					row: '.col-md-9',
					validators: {
						notEmpty: {
							message: 'Please enter from date'
						},
						callback: {
							callback: function (value, validator, $field) {
								var isvalid = true;
								if (!validateDates(value, $('#ExpToDate').val()))
								{
									return {
										valid: false,
										message: 'From Date MUST be less than To Date'
									};
								}
								if ($('#ExpToDate').val() != '')
									validator.updateStatus('ExpToDate', validator.STATUS_VALID, 'callback');
								return true;
							}
						}
					}
				},
				ExpToDate: {
					row: '.col-md-9',
					validators: {
						notEmpty: {
							message: 'Please enter to date'
						},
						callback: {
							callback: function (value, validator, $field) {
								var isvalid = true;
								if (!validateDates($('#ExpFromDate').val(), value))
								{
									return {
										valid: false,
										message: 'To Date MUST be greater than From Date'
									};
								}
								if ($('#ExpFromDate').val() != '')
									validator.updateStatus('ExpFromDate', validator.STATUS_VALID, 'callback');
								return true;
							}
						}
					}
				}
			}
		})
		.on('success.form.fv', function (e) {
			e.preventDefault();
			submitEvent('view', 'expense');
		});
		$('#AddExpense').click(function() {
			$('#ExpenseDialog').remove();
			var modalExpense = buildExpenseModal();
			$(document.body).append(modalExpense);
			$('#ExpenseDialog').modal("show");
			$('#expenseType').text(expType);
			loadCalendar();	
			$('#addexpense_form').formValidation({
				framework: 'bootstrap',
				excluded: ':disabled, :hidden, :not(:visible)',
				feedbackIcons: {
					valid: 'glyphicon glyphicon-ok',
					invalid: 'glyphicon glyphicon-remove',
					validating: 'glyphicon glyphicon-refresh'
				},
				trigger: 'blur',
				fields: {
					NewExpenseDate: {
						row: '.col-md-9',
						validators: {
							notEmpty: {
								message: 'Please enter date'
							}
						}
					},
					NewExpenseAmount: {
						row: '.col-md-9',
						validators: {
							notEmpty: {
								message: 'Please enter expense amount'
							},
							numeric: {
								message: 'The input is not a numeric value',
								thousandsSeparator: '',
								decimalSeparator: '.'
							}
						}
					}
				}
			})
			.on('success.form.fv', function (e) {
				e.preventDefault();
				showConfirmModal('create', 'expense');
			});
		});
	}
	
	function addExpenseTypeEvent()
	{
		var fromdate = new Date();
		var todate = new Date();
		fromdate = moment().add(-1,'d').format('YYYY-MM-DD');
		todate = moment().format('YYYY-MM-DD');		
		$('#ExpFromDate').val(fromdate);
		$('#ExpToDate').val(todate);
		loadCalendar();
		$('#addexpensetype_form').formValidation({
			framework: 'bootstrap',
			excluded: ':disabled, :hidden, :not(:visible)',
			feedbackIcons: {
				valid: 'glyphicon glyphicon-ok',
				invalid: 'glyphicon glyphicon-remove',
				validating: 'glyphicon glyphicon-refresh'
			},
			trigger: 'blur',
			fields: {
				NewExpTypeDate: {
					row: '.col-md-9',
					validators: {
						notEmpty: {
							message: 'Please enter date'
						}
					}
				},
				NewExpTypeName: {
					row: '.col-md-9',
					validators: {
						notEmpty: {
							message: 'Please enter a name'
						}
					}
				}
			}
		})
		.on('err.field.fv', function(e) {
		
		})
		.on('success.form.fv', function (e) {
			e.preventDefault();
			showConfirmModal('create', 'expensetype');
		});
	}
	
	function viewAllExpensesEvent()
	{
		var fromdate = new Date();
		var todate = new Date();
		fromdate = moment().startOf('month').format('YYYY-MM-DD h:mm a');
		todate = moment().endOf('day').format('YYYY-MM-DD h:mm a');
		$('#ExpFromDate').val(fromdate);
		$('#ExpToDate').val(todate);
		loadDateTimeCalendar();
		$('#viewallexpenses_form').formValidation({
			framework: 'bootstrap',
			excluded: ':disabled, :hidden, :not(:visible)',
			feedbackIcons: {
				valid: 'glyphicon glyphicon-ok',
				invalid: 'glyphicon glyphicon-remove',
				validating: 'glyphicon glyphicon-refresh'
			},
			trigger: 'blur',
			fields: {
				ExpFromDate: {
					row: '.col-md-9',
					validators: {
						notEmpty: {
							message: 'Please enter from date'
						},
						callback: {
							callback: function (value, validator, $field) {
								var isvalid = true;
								if (!validateDates(value, $('#ExpToDate').val()))
								{
									return {
										valid: false,
										message: 'From Date MUST be less than To Date'
									};
								}
								if ($('#ExpToDate').val() != '')
									validator.updateStatus('ExpToDate', validator.STATUS_VALID, 'callback');
								return true;
							}
						}
					}
				},
				ExpToDate: {
					row: '.col-md-9',
					validators: {
						notEmpty: {
							message: 'Please enter to date'
						},
						callback: {
							callback: function (value, validator, $field) {
								var isvalid = true;
								if (!validateDates($('#ExpFromDate').val(), value))
								{
									return {
										valid: false,
										message: 'To Date MUST be greater than From Date'
									};
								}
								if ($('#ExpFromDate').val() != '')
									validator.updateStatus('ExpFromDate', validator.STATUS_VALID, 'callback');
								return true;
							}
						}
					}
				}
			}
		})
		.on('err.field.fv', function(e) {
		
		})
		.on('success.form.fv', function (e) {
			e.preventDefault();
			submitEvent('view', 'allexpenses');
		});
	}
	
	function addReportEvent()
	{		
		$('#GenerateReport').prop("disabled", true);	
		if (is_oldreport_enabled)
		{
			$('#GetOldReport').prop("disabled", false);
		}
		else
		{
			$('[data-toggle="tooltip"]').tooltip();
			$('#GetOldReport').prop("disabled", true);
		}
		var fromdate = new Date();
		var todate = new Date();
		fromdate = moment().add(-1,'d').startOf('day').format('YYYY-MM-DD h:mm a');
		todate = moment().add(-1,'d').endOf('day').format('YYYY-MM-DD h:mm a');	
		$('#ReptFromDate').val(fromdate);
		$('#ReptToDate').val(todate);
		loadDateTimeCalendar();
		//var etc = $('#tblReport').elementToCSV();
		$('#report_searchform').formValidation({
			framework: 'bootstrap',
			excluded: ':disabled, :hidden, :not(:visible)',
			feedbackIcons: {
				valid: 'glyphicon glyphicon-ok',
				invalid: 'glyphicon glyphicon-remove',
				validating: 'glyphicon glyphicon-refresh'
			},
			trigger: 'blur',
			fields: {
				ReptFromDate: {
					row: '.col-md-9',
					validators: {
						notEmpty: {
							message: 'Please enter from date'
						},
						callback: {
							callback: function (value, validator, $field) {
								var isvalid = true;
								if (!validateDates(value, $('#ReptToDate').val()))
								{
									return {
										valid: false,
										message: 'From Date MUST be earlier than To Date'
									};
								}
								if ($('#ReptToDate').val() != '')
									validator.updateStatus('ReptToDate', validator.STATUS_VALID, 'callback');
								return true;
							}
						}
					}
				},
				ReptToDate: {
					row: '.col-md-9',
					validators: {
						notEmpty: {
							message: 'Please enter to date'
						},
						callback: {
							callback: function (value, validator, $field) {
								var isvalid = true;
								if (!validateDates($('#ReptFromDate').val(), value))
								{
									return {
										valid: false,
										message: 'To Date MUST be later than From Date'
									};
								}
								if ($('#ReptFromDate').val() != '')
									validator.updateStatus('ReptFromDate', validator.STATUS_VALID, 'callback');
								return true;
							}
						}
					}
				}
			}
		})
		.on('success.form.fv', function (e) {
			e.preventDefault();
			submitEvent('viewoldreport', 'report');
		});
		
		$('#GenerateReport').click(function() {
			submitEvent('build', 'report');
		});
		
		$('#GetLiveReport').click(function() {
			if (validateInputDates())
				submitEvent('viewlivereport', 'report');
			else
				return false;
		});
		
		$('#reportTimeFrame').change(function() {
			if ($('#reportTimeFrame').val() !== '')
				submitEvent('build', 'reportByTimeFrame');
		});
	}
	
	function validateInputDates()
	{
		const fromdate = moment($('#ReptFromDate').val(),'YYYY-MM-DD h:mm a');
		const todate = moment($('#ReptToDate').val(),'YYYY-MM-DD h:mm a');
		const _MS_PER_DAY = 1000 * 60 * 60 * 24;
		var modalMessage = '<div class="modal" id="validateDatesDialog" data-backdrop="static" data-keyboard="false" role="dialog">\
			<div class="modal-dialog">\
				<div class="modal-content" style="margin-top:120px;">\
					<div class="modal-body">\
						<p class="h4 responsemessage">\
						</p>\
					</div>\
					<div class="modal-footer" style="text-align: center;">\
						<button type="button" class="btn btn-warning" id="okButton" data-dismiss="modal">Close</button>\
					</div>\
				</div>\
			</div>\
			</div>';
		if ($('#validateDatesDialog').hasClass('in'))
			$('#validateDatesDialog').remove();
		if (!validateDates(fromdate, todate))
		{
			$(document.body).append(modalMessage);
			$('p.responsemessage').addClass("alert alert-warning");
			$('p.responsemessage').html('From Date MUST be less than To Date.');
			$("#validateDatesDialog").modal("show");
			return false;
		}
		if (20<=Math.floor((todate - fromdate) / _MS_PER_DAY)) {
			$(document.body).append(modalMessage);
			$('p.responsemessage').addClass("alert alert-warning");
			$('p.responsemessage').html('Date range should not exceed 20 days.');
			$("#validateDatesDialog").modal("show");
			return false;
		}
		return true;
	}
	
	function addRevenueEvent()
	{
		var fromdate = new Date();
		var todate = new Date();
		fromdate = moment().startOf('day').format('YYYY-MM-DD h:mm a');
		todate = moment().endOf('day').format('YYYY-MM-DD h:mm a');
		$('#RevFromDate').val(fromdate);
		$('#RevToDate').val(todate);
		loadDateTimeCalendar();
		
		$('#rev_searchform').formValidation({
			framework: 'bootstrap',
			excluded: ':disabled, :hidden, :not(:visible)',
			feedbackIcons: {
				valid: 'glyphicon glyphicon-ok',
				invalid: 'glyphicon glyphicon-remove',
				validating: 'glyphicon glyphicon-refresh'
			},
			trigger: 'blur',
			fields: {
				RevFromDate: {
					row: '.col-md-9',
					validators: {
						notEmpty: {
							message: 'Please enter from date'
						},
						callback: {
							callback: function (value, validator, $field) {
								var isvalid = true;
								if (!validateDates(value, $('#RevToDate').val())) {
									return {
										valid: false,
										message: 'From Date MUST be less than To Date'
									};
								}
								if ($('#RevToDate').val() != '')
									validator.updateStatus('RevToDate', validator.STATUS_VALID, 'callback');
								return true;
							}
						}
					}
				},
				RevToDate: {
					row: '.col-md-9',
					validators: {
						notEmpty: {
							message: 'Please enter to date'
						},
						callback: {
							callback: function (value, validator, $field) {
								var isvalid = true;
								if (!validateDates($('#RevFromDate').val(), value)) {
									return {
										valid: false,
										message: 'To Date MUST be greater than From Date'
									};
								}
								if ($('#RevFromDate').val() != '')
									validator.updateStatus('RevFromDate', validator.STATUS_VALID, 'callback');
								return true;
							}
						}
					}
				}
			}
		})
		.on('success.form.fv', function (e) {
			e.preventDefault();
			submitEvent('view', 'revenue');
		});
	}
	
	function addVendorEvent()
	{
		$('.saleslist ul').on('click', 'li', function() {		
			var statusObj = {};
			salespersonid = $(this).find('a').prop('href').split('#salesperson')[1];
			if (salespersonid === 'Add')
			{
				$('#SalesPersonDialog').remove();
				var response = {"SalesPersonName":"","SalesCellPhone":"","SalesOfficePhone":"","SalesEmail":""};
				var modalSalesPerson = buildSalespersonModal(response);
				$(document.body).append(modalSalesPerson);
				$("#SalesPersonDialog").modal("show");
				$('#UpdateSalesperson').html('Add Salesperson');
				//$('#DeleteSalesPerson').hide();
				addSalesPersonEvent();
			}
			else
				getSalesPersonByIdReq(salespersonid, statusObj, processCallBack);
		});

		$('#vendorform').formValidation({
		framework: 'bootstrap',
		excluded: ':disabled, :hidden, :not(:visible)',
        feedbackIcons: {
            valid: 'glyphicon glyphicon-ok',
            invalid: 'glyphicon glyphicon-remove',
            validating: 'glyphicon glyphicon-refresh'
        },
		trigger: 'blur',
		fields: {
			VendorName: {
				row: '.col-md-8',
				validators: {
					notEmpty: {
						message: 'Please enter Vendor Name'
					}
				}
			}
		}
	})
	.on('success.form.fv', function (e) {
		e.preventDefault();
		if (vendorid === 'Add')
		{
			showConfirmModal('create', 'vendor');
		}
		else
			showConfirmModal('update', 'vendor');
		});
	}

	function addSalesPersonEvent()
	{
		$('#salespersonform').formValidation({
			framework: 'bootstrap',
			excluded: ':disabled, :hidden, :not(:visible)',
			feedbackIcons: {
				valid: 'glyphicon glyphicon-ok',
				invalid: 'glyphicon glyphicon-remove',
				validating: 'glyphicon glyphicon-refresh'
			},
			trigger: 'blur',
			fields: {
				SalesPersonName: {
					row: '.col-md-8',
					validators: {
						notEmpty: {
							message: 'Please enter Sales Name'
						}
					}
				},
				SalesCellPhone: {
					row: '.col-md-9',
					validators: {
						integer: {
							message: 'The value is not a valid cell phone#'
						}
					}
				},
				SalesEmail: {
					row: '.col-md-9',
					validators: {
						emailAddress: {
							message: 'The value is not a valid email'
						}
					}
				}
			}
		})
		.on('success.form.fv', function (e) {
			e.preventDefault();
			if (salespersonid === 'Add')
			{
				showConfirmModal('create', 'salesperson');
			}
			else
				showConfirmModal('update', 'salesperson');			
		});
	}
	
	function addCategoryEvent()
	{
		$('#categoryform').formValidation({
		framework: 'bootstrap',
		excluded: ':disabled, :hidden, :not(:visible)',
        feedbackIcons: {
            valid: 'glyphicon glyphicon-ok',
            invalid: 'glyphicon glyphicon-remove',
            validating: 'glyphicon glyphicon-refresh'
        },
		trigger: 'blur',
		fields: {
			CategoryName: {
				row: '.col-md-7',
				validators: {
					notEmpty: {
						message: 'Please enter Category Name'
					}
				}
			}
		}
	})
	.on('success.form.fv', function (e) {
		e.preventDefault();
		if (catid === 'Add')
		{
			showConfirmModal('create', 'category');
		}
		else
			showConfirmModal('update', 'category');
		});
	}
	
	function addInvoiceEvent()
	{
		loadCalendar();
		var importdate = new Date();
		importdate = moment().startOf('day').format('YYYY-MM-DD h:mm a');
		$('#ImportDate').val(importdate);
		loadDateTimeCalendar();
		$(".close").on('click', function(e) {
			$('.vendorerror').hide();
			$('.validatevendor').removeClass('has-error')
		});
		$("#Pdf").fileinput({
            'theme': 'fas',
			//'allowedFileExtensions': ['pdf'],
            'uploadUrl': apibaseurl+'/api/invoice/extract/united',
            overwriteInitial: true,
			'elErrorContainer': '#errorBlock'
        }).on('filepreupload', function(event, data, previewId, index) {
			if (!$('#selectvendor').val())
			{
				$('.validatevendor').removeClass('has-success').addClass('has-error');
				$('.vendorerror').show();
				return {
				   message: "You MUST select a vendor", 
				   data: {key1: 'Key 1', detail1: 'Detail 1'}
				};
			}
			$('.vendorerror').hide();
			$('.validatevendor').removeClass('has-error').addClass('has-success');
			data.formdata.append('InputDate', $('#ImportDate').val());
			data.formdata.append('VendorId', $('#selectvendor').val());
			data.formdata.append('Login.MerchantId', merchantinfo.mid);
			data.formdata.append('Login.AccessToken', merchantinfo.oauth);
		}).on('fileuploaded', function(event, data, previewId, index) {
			var response = data.response;
			alert(response.message);
		}).on('fileuploaderror', function(event, data, msg) {
			var response = data.jqXHR;
			alert(JSON.parse(response.responseText).message);
		});
		$('#inv_searchform').formValidation({
			framework: 'bootstrap',
			excluded: ':disabled, :hidden, :not(:visible)',
			feedbackIcons: {
				valid: 'glyphicon glyphicon-ok',
				invalid: 'glyphicon glyphicon-remove',
				validating: 'glyphicon glyphicon-refresh'
			},
			trigger: 'blur',
			fields: {
				CheckNo: {
					row: '.col-md-9',
					validators: {
						integer: {
							message: 'The input is not valid'
						}
					}
				}
			}
		})
		.on('success.form.fv', function (e) {
			e.preventDefault();
			submitEvent('view', 'invoice');
		});
		$('#inv_loadform').formValidation({
			framework: 'bootstrap',
			excluded: ':disabled, :hidden, :not(:visible)',
			feedbackIcons: {
				valid: 'glyphicon glyphicon-ok',
				invalid: 'glyphicon glyphicon-remove',
				validating: 'glyphicon glyphicon-refresh'
			},
			trigger: 'blur',
			fields: {
				InvoiceFromDate: {
					row: '.col-md-9',
					validators: {
						notEmpty: {
							message: 'Please enter from date'
						},
						callback: {
							callback: function (value, validator, $field) {
								var isvalid = true;
								if (!validateDates(value, $('#InvoiceToDate').val())) {
									return {
										valid: false,
										message: 'From Date MUST be less than To Date'
									};
								}
								if ($('#InvoiceToDate').val() != '')
									validator.updateStatus('InvoiceToDate', validator.STATUS_VALID, 'callback');
								return true;
							}
						}
					}
				},
				InvoiceToDate: {
					row: '.col-md-9',
					validators: {
						notEmpty: {
							message: 'Please enter to date'
						},
						callback: {
							callback: function (value, validator, $field) {
								var isvalid = true;
								if (!validateDates($('#InvoiceFromDate').val(), value)) {
									return {
										valid: false,
										message: 'To Date MUST be greater than From Date'
									};
								}
								if ($('#InvoiceFromDate').val() != '')
									validator.updateStatus('InvoiceFromDate', validator.STATUS_VALID, 'callback');
								return true;
							}
						}
					}
				},
				selectvendor: {
					row: '.col-md-9',
					validators: {
						notEmpty: {
							message: 'Please select vendor'
						}
					}
				},
				InvoiceTotalAmount: {
					row: '.col-md-9',
					validators: {
						numeric: {
							message: 'The input is not a numeric value',
							thousandsSeparator: '',
							decimalSeparator: '.'
						}
					}
				},
				CheckNo: {
					row: '.col-md-9',
					validators: {
						integer: {
							message: 'The input is not valid'
						}
					}
				}
			}
		})
		.on('success.form.fv', function (e) {
			e.preventDefault();
			submitEvent('view', 'invoicedetails');
		});
		
		$('#AddInvoice').click(function() {
			if ($('#InvoiceDialog')) {
				$('#InvoiceDialog').remove();
			}
			var statusObj = {};
			var modalInvoice = buildInvoiceModal();
			$(document.body).append(modalInvoice);
			$("#InvoiceDialog").modal("show");
			$("#selectvendor option").each(function() {
				if (this.value !== "")
					$('#newinvvendor').append($('<option></option>').val(this.value).html(this.innerHTML));
			});
			$('.selectpicker').selectpicker();
			$(".categorylist").find('input:checkbox').each(function() {
				$('#newinvcategory').append($('<option></option>').val($(this).attr('id').split('chkcat')[1]).html($(this).closest('label').text()));
			});
			$('#newinvcategory').selectpicker('refresh');
			$("#newinvvendor").change(function() {
				getSalesPersonByVendorIdReq(this.value, statusObj, processCallBack);
			});
			$('.selectpicker').on('change', function () {
				if ($(this).val() !== 'undefined' && $(this).val() !== '')
				$('#newinvoice_form').bootstrapValidator('enableFieldValidators', 'newinvcategory', 'notEmpty', false);
			});
			loadCalendar();
			
			$('#newinvoice_form').formValidation({
				framework: 'bootstrap',
				excluded: ':disabled, :hidden, :not(:visible)',
				feedbackIcons: {
					valid: 'glyphicon glyphicon-ok',
					invalid: 'glyphicon glyphicon-remove',
					validating: 'glyphicon glyphicon-refresh'
				},
				trigger: 'blur',
				fields: {
					InvoiceDate: {
						row: '.col-md-9',
						validators: {
							notEmpty: {
								message: 'Please enter invoice date'
							}
						}
					},
					newinvvendor: {
						row: '.col-md-9',
						validators: {
							notEmpty: {
								message: 'Please select vendor'
							}
						}
					},
					newinvcategory: {
						row: '.col-md-9',
						validators: {
							notEmpty: {
								message: 'Please select category'
							}
						}
					},
					NewInvoiceAmount: {
						row: '.col-md-9',
						validators: {
							notEmpty: {
								message: 'Please enter invoice amount'
							},
							numeric: {
								message: 'The input is not a numeric value',
								thousandsSeparator: '',
								decimalSeparator: '.'
							}
						}
					},
					NewInvCheckNo: {
						row: '.col-md-9',
						validators: {
							integer: {
								message: 'The input is not valid'
							}
						}
					}
				}
			})
			.on('err.field.fv', function(e) {
			
			})
			.on('success.form.fv', function (e) {
				e.preventDefault();
				showConfirmModal('create', 'invoice');
			});
		});
		
		$('#uplFile').change(function() {
			$('#selinvoicefile').text($(this).val());
		});

		$('#btnBrowse').click(function(){
			$('#uplFile').click();
		});
		
		$('#release').unbind('click').click(function() {
			var qtyIsInvalid=false;
			$('#detailTable'+expandedRow+' tr.selected').each (function() {				
				var upc_in_table = $(this).find('td').eq(1).html(); //read upc
				var name_td = $(this).find('td').eq(5);
				var code_td = $(this).find('td').eq(6);
				var cost_td = $(this).find('td').eq(7);
				var price_td = $(this).find('td').eq(8);
				var qty_td = $(this).find('td').eq(10);
				if (name_td.find('input').val()) // check edit mode enable or not, if enable, read value from input control, else read from innerHtml
				{
					name_td.html(name_td.find('input').val()); //read clover name
					//below 5 lines show edit/delete buttons in the edit row and hide accept / cancel
					$(this).find('#bAcep').hide();
					$(this).find('#bCanc').hide();
					$(this).find('#bEdit').show();
					$(this).find('#bElim').show();
					$(this).attr('id', '');
				}
				if (code_td.find('input').val())
					code_td.html(code_td.find('input').val()); //read clover code
				if (cost_td.find('input').val())
					cost_td.html(cost_td.find('input').val()); //read clover cost
				if (price_td.find('input').val())
					price_td.html(price_td.find('input').val()); //read clover price
				if (qty_td.find('input').val())
					qty_td.html(qty_td.find('input').val()); //read clover quantity plus invocie quantity
				jQuery.each(detail_data, function (i, val) {
					if (val.ProductCode === upc_in_table) 
					{
						val.CloverInventory.Name = name_td.html().trim();
						val.CloverInventory.Code = code_td.html().trim();
						val.CloverInventory.Price = price_td.html().trim();
						val.CloverInventory.Cost = cost_td.html().trim();
						val.CloverInventory.NewQuantity = qty_td.html().trim();
					}
					//below the quantity input of each row was validated
					if (Number.isNaN(val.CloverInventory.NewQuantity) || parseFloat(val.CloverInventory.NewQuantity) <= 0)
					{
						alert('The quantity of "'+val.CloverInventory.Name+'" MUST be greater than 0');
						qtyIsInvalid=true;
						return false;
					}						
				});
				
			 });
			if(qtyIsInvalid)
				return false;
			$('#release').prop('disabled', true);
			showConfirmModal('createOrupdate', 'invoicedetails', detail_data);
		});
	}
	
	function navbartoggle_trigger()
	{
		if($('.toggle-navbar').css('display') !='none'){
            $('.toggle-navbar').trigger( "click" );
			$('.content-container').show();
            $('.page-footer').show();
        }
	}
	
	function showRequiredSubscription(sub)
	{
		var modalMessage = '<div class="modal" id="SubscriptionDialog" data-backdrop="static" data-keyboard="false" role="dialog">\
			<div class="modal-dialog">\
				<div class="modal-content" style="margin-top:120px;">\
				<div class="modal-header text-center"><button type="button" class="close" data-dismiss="modal" aria-hidden="true">X</button><label>Required Below Subscription</label></div>\
					<div class="modal-body">\
						<p class="h4 text-center">\
							<span class="responsemessage"></span>\
						</p>\
					</div>\
					<div class="modal-footer" style="text-align: center;">\
						<button type="button" class="btn btn-warning" id="successButton" data-dismiss="modal">Close</button>\
					</div>\
				</div>\
			</div>\
			</div>';
		if ($("#SubscriptionDialog").hasClass("in"))
			$("#SubscriptionDialog").remove();
		$(document.body).append(modalMessage);
		$('span.responsemessage').addClass("alert alert-danger");
		$('span.responsemessage').html(sub);
		$("#SubscriptionDialog").modal("show");
	}
	
	function showSuccessModal(message)
	{
		var modalMessage = '<div class="modal" id="MessageDialog" data-backdrop="static" data-keyboard="false" role="dialog">\
			<div class="modal-dialog">\
				<div class="modal-content" style="margin-top:120px;">\
					<div class="modal-body">\
						<p class="h4 text-center">\
							<span class="alert alert-success responsemessage"></span>\
						</p>\
					</div>\
					<div class="modal-footer" style="text-align: center;">\
						<button type="button" class="btn btn-success" id="successButton" data-dismiss="modal">Done</button>\
					</div>\
				</div>\
			</div>\
			</div>';
		if ($("#MessageDialog").hasClass("in"))
			$("#MessageDialog").remove();
		$(document.body).append(modalMessage);
		$('span.responsemessage').html(message+' successfully');
		$("#MessageDialog").modal("show");
	}
	
	function showFailureModal(message)
	{
		var modalMessage = '<div class="modal" id="MessageDialog" data-backdrop="static" data-keyboard="false" role="dialog">\
			<div class="modal-dialog">\
				<div class="modal-content" style="margin-top:120px;">\
					<div class="modal-body">\
						<p class="h4 text-center">\
							<span class="alert alert-danger responsemessage"></span>\
						</p>\
					</div>\
					<div class="modal-footer" style="text-align: center;">\
						<button type="button" class="btn btn-success" id="failureButton" data-dismiss="modal">Close</button>\
					</div>\
				</div>\
			</div>\
			</div>';
			if ($("#MessageDialog").hasClass("in"))
				$("#MessageDialog").remove();
			$(document.body).append(modalMessage);
			$('span.responsemessage').html(message+' failed');
			$("#MessageDialog").modal("show");
	}
	
	function showConfirmModal(action, targetname, data)
	{
		var modalMessage = '<div class="modal fade" id="confirm-submit" tabindex="-1" role="dialog" aria-labelledby="myModalLabel" aria-hidden="true">\
		<div class="modal-dialog" style="margin-top:120px;">\
			<div class="modal-content">\
				<div class="modal-header">Confirm Dialog</div>\
				<div class="modal-body text-center">Are you sure you want to '+action+' this '+targetname+'?</div>\
				<div class="modal-footer">\
					<button type="button" class="btn btn-default" data-dismiss="modal">Cancel</button>\
					<button type="button" id="okButton" class="btn btn-success success" data-dismiss="modal">Submit</button>\
				</div>\
			</div>\
		</div></div>';
		$('#confirm-submit').remove();
		$(document.body).append(modalMessage);
		$("#confirm-submit").modal("show");		
		$("#confirm-submit").on('click', '#okButton', function (event) {
			submitEvent(action, targetname, data);
		});
	}
	
	function loadCalendar()
	{
		bindDatePicker();
	}
	
	function loadDateTimeCalendar()
	{
		bindDateTimePicker();
	}
	
	function submitEvent (action, targetname, data)
	{
		var statusObj = {};
		var jsoninfo = {};
		jsoninfo["Login"] = {MerchantId:merchantinfo.mid,AccessToken:merchantinfo.oauth};
		switch (targetname)
		{
			case "vendor" :
				jsoninfo["VendorName"] = $('#VendorName').val();				
				if (action === "update") {
					jsoninfo["VendorId"] = vendorid;
					var result = updateVendorReq(jsoninfo, statusObj, processCallBack);
				}
				else if (action === "create")
				{
					jsoninfo["VendorId"] = 0;
					createVendorReq(jsoninfo, statusObj, processCallBack);
				}
				break;
			case "category" :
				jsoninfo["CatName"] = $('#CategoryName').val();				
				if (action === "update") {
					jsoninfo["CatId"] = catid;
					updateCategoryReq(jsoninfo, statusObj, processCallBack);
				}
				else if (action === "create")
				{
					jsoninfo["CatId"] = 0;
					createCategoryReq(jsoninfo, statusObj, processCallBack);
				}
				break;
			case "salesperson":				
				jsoninfo["SalesPersonName"] = $('#SalesPersonName').val();
				jsoninfo["SalesCellPhone"] = $('#SalesCellPhone').val();
				jsoninfo["SalesOfficePhone"] = $('#SalesOfficePhone').val();
				jsoninfo["SalesEmail"] = $('#SalesEmail').val();
				jsoninfo["VendorId"] = vendorid;
				if (action === "update") {
					jsoninfo["SalespersonId"] = salespersonid;
					updateSalespersonReq(jsoninfo, statusObj, processCallBack);					
				}
				else if (action === "create")
				{
					jsoninfo["SalespersonId"] = 0;
					createSalespersonReq(jsoninfo, statusObj, processCallBack);
				}
				$("#SalesPersonDialog").modal("hide");
				break;
			case "invoice":
				if (action === "view")
				{
					var selected_cat=[];
					$('.categorylist input:checked').each(function() {
						selected_cat.push($(this).attr('id').split('chkcat')[1]);
					});
					if ($('#FromDate').val())
						jsoninfo["FromDate"] = $('#FromDate').val();
					if ($('#ToDate').val())
						jsoninfo["ToDate"] = $('#ToDate').val();
					if ($('#selectvendor').val())
						jsoninfo["VendorId"] = $('#selectvendor').val();
					if ($('#CheckNo').val())
						jsoninfo["CheckNumber"] = $('#CheckNo').val();
					if ($('#InvoiceNo').val())
						jsoninfo["InvoiceNumber"] = $('#InvoiceNo').val();
					if (selected_cat.length > 0)
						jsoninfo["CatIds"] = selected_cat;
					getInvoicesReq(jsoninfo,statusObj,processCallBack);
				}
				else if (action === "create")
				{
					var strArrCategory = $('#newinvcategory').val().toString().split(',');
					var categoryIntArr = [];
					for(var i=0; i < strArrCategory.length; i++)
						categoryIntArr.push(parseInt(strArrCategory[i]));
					jsoninfo["Created"] = $('#InvoiceDate').val();
					jsoninfo["VendorId"] = $('#newinvvendor').val();
					jsoninfo["CatIds"] = categoryIntArr;
					jsoninfo["InvoiceAmount"] = $('#NewInvoiceAmount').val();
					if ($('#NewInvCheckNo').val() !== '')
						jsoninfo["CheckNumber"] = $('#NewInvCheckNo').val();
					jsoninfo["InvoiceNumber"] = $('#NewInvoiceNo').val();
					jsoninfo["Description"] = $('#NewInvoiceNotes').val();
					if ($('#newinvsalesperson').val() !== undefined && $('#newinvsalesperson').val() !== null && $('#newinvsalesperson').val() !== "")
						jsoninfo["SalesPersonId"] = $('#newinvsalesperson').val();
					createInvoiceReq(jsoninfo, statusObj, processCallBack);
				}
				break;
			case "invoicedetails":
				if (action === "view")
				{
					jsoninfo['CatIds'] = '';
					if ($('#InvoiceFromDate').val())
						jsoninfo['FromDate'] = $('#InvoiceFromDate').val();
					if ($('#InvoiceToDate').val())
						jsoninfo['ToDate'] = $('#InvoiceToDate').val();
					if ($('#newstockcategory').val())
					{
						var categoryIdArr = $('#newstockcategory').val().toString().split(',');
						jsoninfo['CatIds'] = categoryIdArr;
					}
					if ($('#selectvendor').val())
					{
						jsoninfo['VendorId'] = $('#selectvendor').val();
					}
					if ($('#CheckNo').val())
						jsoninfo['CheckNumber'] = $('#CheckNo').val();
					if ($('#InvoiceNo').val())
						jsoninfo['InvoiceNumber'] = $('#InvoiceNo').val();
					jsoninfo["InvoiceAmount"] = $('#InvoiceTotalAmount').val();
					getInvoiceDetailsReq(jsoninfo,statusObj,processCallBack);
				}
				else if (action === "createOrupdate")
				{
					$.each(data,function(i,v){       
						v.Login = {MerchantId:merchantinfo.mid,AccessToken:merchantinfo.oauth};
					});
					createOrUpdateInvoiceDetailsReq(data,statusObj,processCallBack);
				}
				break;
			case "revenue":
				if (action === "view")
				{
					jsoninfo = {};
					if ($('#RevFromDate').val())
						jsoninfo["FromDate"] = $('#RevFromDate').val();
					if ($('#RevToDate').val())
						jsoninfo["ToDate"] = $('#RevToDate').val();
					if ($('#selectpaytype').val())
						jsoninfo["Tender"] = $('#selectpaytype').val();
					jsoninfo["Login"] = {MerchantId:merchantinfo.mid,AccessToken:merchantinfo.oauth};
					jsoninfo["CheckCost"] = false;
					getRevenueReq(jsoninfo,statusObj,processCallBack);
				}
				break;
			case "cash":
				if (action === "view")
				{
					if ($('#CashFromDate').val())
						jsoninfo["FromDate"] = $('#CashFromDate').val();
					if ($('#CashToDate').val())
						jsoninfo["ToDate"] = $('#CashToDate').val();
					getCashReq(jsoninfo,statusObj,processCallBack);
				}
				else if (action === "create")
				{
					jsoninfo["Created"] = $('#NewCashDate').val();
					jsoninfo["Amount"] = $('#NewCashAmount').val();
					jsoninfo["Description"] = $('#NewCashNotes').val();					
					createCashReq(jsoninfo, statusObj, processCallBack);
				}
				break;
			case "report":
				$('#reportTimeFrame').val('');
				if ($('#ReptFromDate').val())
					jsoninfo["FromDate"] = $('#ReptFromDate').val();
				if ($('#ReptToDate').val())
					jsoninfo["ToDate"] = $('#ReptToDate').val();
				jsoninfo["CheckCost"] = true;
				if (action === "viewoldreport")
				{
					getOldReportReq(jsoninfo,statusObj,processCallBack);
				}
				if (action === "viewlivereport")
				{
					getLiveReportReq(jsoninfo,statusObj,processCallBack);
				}
				if (action === 'build')
				{
					buildReportReq(jsoninfo, statusObj, processCallBack);
				}
				break;
			case "reportByTimeFrame":
				var today = new Date();
				jsoninfo["ToDate"] = moment(new Date()).add(-1,'d').endOf('day').format('YYYY-MM-DD h:mm a');
				jsoninfo["CheckCost"] = true;
				switch ($('#reportTimeFrame').val()) {
					case 'yesterday':
						jsoninfo["FromDate"] = moment(new Date()).add(-1,'d').startOf('day').format('YYYY-MM-DD h:mm a');
						break;
					case 'previousmonth':
						jsoninfo["FromDate"] = moment(new Date()).add(-1,'M').startOf('month').format('YYYY-MM-DD h:mm a');
						jsoninfo["ToDate"] = moment(new Date()).add(-1,'M').endOf('month').format('YYYY-MM-DD h:mm a');
						break;
					case 'previousmonthlastyear':
						jsoninfo["FromDate"] = moment(new Date()).add(-1,'y').add(-1,'M').startOf('month').format('YYYY-MM-DD h:mm a');
						jsoninfo["ToDate"] = moment(new Date()).add(-1,'y').add(-1,'M').endOf('month').format('YYYY-MM-DD h:mm a');
						break;
					case 'sameperiodlastyear':
						if ($('#ReptFromDate').val())
							jsoninfo["FromDate"] = moment($('#ReptFromDate').val(),'YYYY-MM-DD h:mm a').add(-1,'y').format('YYYY-MM-DD h:mm a');
						if ($('#ReptToDate').val())
							jsoninfo["ToDate"] = moment($('#ReptToDate').val(),'YYYY-MM-DD h:mm a').add(-1,'y').format('YYYY-MM-DD h:mm a');
						break;
					case 'lastonemonth':
						jsoninfo["FromDate"] = moment(new Date(today.setMonth(today.getMonth() - 1))).startOf('day').format('YYYY-MM-DD h:mm a');
						break;
					case 'lastthreemonths':
						jsoninfo["FromDate"] = moment(new Date(today.setMonth(today.getMonth() - 3))).startOf('day').format('YYYY-MM-DD h:mm a');
						break;
					case 'mtd':
						jsoninfo["FromDate"] = moment(new Date()).startOf('month').format('YYYY-MM-DD h:mm a');
						/*if (new Date().getFullYear() > moment(new Date().add(-1,'d')).getFullYear())
							jsoninfo["ToDate"] = moment(new Date()).endOf('day').format('YYYY-MM-DD h:mm a');*/
						break;
					case 'previousyear':
						jsoninfo["FromDate"] = moment(new Date()).add(-1,'y').startOf('year').format('YYYY-MM-DD h:mm a');
						jsoninfo["ToDate"] = moment(new Date()).add(-1,'y').endOf('year').format('YYYY-MM-DD h:mm a');
						break;
					case 'ytd':
						jsoninfo["FromDate"] = moment(new Date(new Date().getFullYear(), 0, 1)).startOf('day').format('YYYY-MM-DD h:mm a');
						break;
				}
				$('#ReptFromDate').val(jsoninfo["FromDate"]);
				$('#ReptToDate').val(jsoninfo["ToDate"]);
				getOldReportReq(jsoninfo, statusObj,processCallBack);
				break;
			case "dailyreport":
				if (action === 'view')
				{
					jsoninfo = {};
					jsoninfo["Login"] = {MerchantId:merchantinfo.mid,AccessToken:merchantinfo.oauth};
					jsoninfo["YearMonth"] = data;
					buildDailyReportReq(jsoninfo, statusObj, processCallBack);
				}
				break;
			case "expensetype":
				if (action === "create")
				{
					jsoninfo["Created"] = $('#NewExpTypeDate').val();
					jsoninfo["Name"] = $('#NewExpTypeName').val();
					jsoninfo["Description"] = $('#NewExpTypeNotes').val();					
					createExpenseTypeReq(jsoninfo, statusObj, processCallBack);
				}
				break;
			case "expense":
				if (action === "view")
				{
					if ($('#ExpFromDate').val())
						jsoninfo["FromDate"] = $('#ExpFromDate').val();
					if ($('#ExpToDate').val())
						jsoninfo["ToDate"] = $('#ExpToDate').val();
					jsoninfo["ExpTypeId"] = $('#exptypeid').val();
					getExpenseReq(jsoninfo,statusObj,processCallBack);
				}
				else if (action === "create")
				{
					jsoninfo["ExpTypeId"] = $('#exptypeid').val();
					jsoninfo["Created"] = $('#NewExpenseDate').val();
					jsoninfo["Amount"] = $('#NewExpenseAmount').val();
					jsoninfo["Description"] = $('#NewExpenseNotes').val();
					createExpenseReq(jsoninfo, statusObj, processCallBack);
				}
				break;
			case "allexpenses":
				if (action === "view") {
					if (jsoninfo['ExpenseTypeIds']) {
						jsoninfo['ExpenseTypeIds'] = '';
					}
					if ($('#ExpFromDate').val())
						jsoninfo["FromDate"] = $('#ExpFromDate').val();
					if ($('#ExpToDate').val())
						jsoninfo["ToDate"] = $('#ExpToDate').val();
					if ($('#allexpensetypes').val())
					{
						var expTypeIdArr = $('#allexpensetypes').val().toString().split(',');
						jsoninfo['ExpenseTypeIds'] = expTypeIdArr;
					}
					getAllExpensesReq(jsoninfo,statusObj,processCallBack);
				}
				break;
			case "stock":
				if (action === "calculate")
				{
					jsoninfo["ReportFreq"] = $('#selectfrequency').val();
					jsoninfo["CurrentDate"] = $('#CurrentDate').val();
					if ($('#newstockcategory').val())
					{
						var categoryIdArr = $('#newstockcategory').val().toString().split(',');
						jsoninfo["CatIds"] = categoryIdArr;
					}
					if ($('#selectvendor').val())
					{
						jsoninfo["VendorName"] = getVendorName($('#selectvendor').val());
					}
					calculateStockReq(jsoninfo, statusObj, processCallBack);
				}
				else if (action === "search")
				{
					jsoninfo["RecordDate"] = $('#StockRecordDate').val();
					jsoninfo["SearchKeyWord"] = $('#SrchTerm').val();
					jsoninfo["LabelName"] = $('#SrchLabel').val();
					searchStockReq(jsoninfo, statusObj, processCallBack);
				}
				else if (action === "update") {
					jsoninfo["Login"] = {MerchantId:merchantinfo.mid,AccessToken:merchantinfo.oauth};
					jsoninfo["Name"] = $('#itemname').val().trim();
					jsoninfo["CategoryName"] = $('#newstockcategory option:selected').text();
					jsoninfo["Price"] = $('#itemprice').val();
					jsoninfo["Cost"] = $('#itemcost').val();
					jsoninfo["Code"] = $('#productcode').val();
					jsoninfo["LabelName"] = $('#selectvendor option:selected').text();
					jsoninfo["Quantity"] = $('#quantity').val();
					jsoninfo["Sku"] = $('#sku').val();
					jsoninfo["Id"] = $('#itemid').val();
					updateCloverInventoryByIdReq(jsoninfo,statusObj,processCallBack);
					$('#StockDialog').modal('hide');
					$('#stock_form').data('formValidation').resetForm();
				}
				else if (action === "create") {
					jsoninfo["Login"] = {MerchantId:merchantinfo.mid,AccessToken:merchantinfo.oauth};
					jsoninfo["Name"] = $('#itemname').val().trim();
					jsoninfo["Price"] = $('#itemprice').val();
					jsoninfo["Cost"] = $('#itemcost').val();
					jsoninfo["Code"] = $('#productcode').val();
					jsoninfo["CategoryId"] = $('#newstockcategory option:selected').val();
					jsoninfo["LabelId"] = $('#selectvendor option:selected').val();
					jsoninfo["Quantity"] = $('#quantity').val();
					jsoninfo["Sku"] = $('#sku').val();
					createCloverInventoryReq(jsoninfo,statusObj,processCallBack);
					$('#StockDialog').modal('hide');
					$('#stock_form').data('formValidation').resetForm();
				}
				break;
		}		
	}
	function operateFormatter(value, row, index) {
		var html = [];
		var newColHtml = '<div class="btn-group" style="margin:0;padding:0">';
		//below adding data attribute to edit button so will be able to detect under which table the button gets clicked
		newColHtml += '<button id="bEdit" type="button" data-recordtype='+row.Type+' class="btn btn-xs btn-info" title="Edit" onclick="rowEdit(this);">' +
'<span class="glyphicon glyphicon-pencil"></span>'+
'</button>'+
'<button id="bElim" type="button" class="btn btn-xs btn-danger" title="Delete" onclick="rowElim(this);">' +
'<span class="glyphicon glyphicon-trash"></span>'+
'</button>';
//below the row identifier is assigned to attribute so that each row update would be uniquely identified and performed
if (row.Type === 'IsInvoiceRecord')
{
	newColHtml += '<button id="bAcep" type="button" data-recordtype='+row.Type+' data-invoiceid='+row.InvoiceId+' class="btn btn-xs btn-success" style="display:none;" onclick="rowAcep(this);">';
}
else if (row.Type === 'IsInvoiceDetail')
{
	newColHtml += '<button id="bAcep" type="button" data-recordtype='+row.Type+' data-invoiceitemid='+row.InvoiceItemId+' class="btn btn-xs btn-success" style="display:none;" onclick="rowAcep(this);">';
}
newColHtml += '<span class="glyphicon glyphicon-ok"></span>'+
'</button>'+
'<button id="bCanc" type="button" data-recordtype='+row.Type+' class="btn btn-xs btn-default" style="display:none;" onclick="rowCancel(this);">' + 
'<span class="glyphicon glyphicon-remove" ></span>'+
'</button>'+
    '</div>';
	html.push(newColHtml);
		return html.join('');
	 }
	function totalTextFormatter(data) {
		return 'Total';
	}
	function totalCountFormatter(data) {
		return 'Count: ' + data.length;
	}
	
	function totalAmountFormatter(data) {
		var field = this.field
		return 'Amount: $' + data.map(function (row) {
		  return +row[field];
		}).reduce(function (sum, i) {
		  return (parseFloat(sum) + parseFloat(i)).toFixed(2);
		}, 0);
	 }
	 
	function getIdSelections($detailtable) {
		return $.map($detailtable.bootstrapTable('getSelections'), function (row) {
		  return row.InvoiceItemId;
		});
	  }

	var getVendorName = function(vendorid) {
		var vendorname='';
		var select_vendor = $("#selectvendor option");
		select_vendor.each(function() {		
			if (this.value === vendorid.toString()) {
				vendorname = this.innerHTML;
				return false;
			}
		});
		return vendorname; 
	};
	var getCatName = function(catids) {
		var catname = [];
		var select_cat = $(".categorylist").find('input:checkbox');
		select_cat.each(function() {		
			if (catids.includes(parseInt($(this).attr('id').split('chkcat')[1]))) {
				catname.push($(this).closest('label').text());
			}
		});
		return catname.join();
	};
	var getCatNameFromDropdownById = function(catids) {
		var catname=[];
		var select_cat = $(".dropdown-menu.category a");
		select_cat.each(function() {
			if (catids.includes(parseInt($(this).attr('href').split('#category')[1]))) {
				catname.push($(this).closest('a').text());
			}
		});
		return catname.join();
	};
	function dateFromString(str) {
	  var a = $.map(str.split(/[^0-9]/), function(s) { return parseInt(s, 10) });
	  return new Date(a[0], a[1]-1 || 0, a[2] || 1, a[3] || 0, a[4] || 0, a[5] || 0, a[6] || 0);
	}
});